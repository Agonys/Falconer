import type { GameSocket } from '@core/connection/OwnSocket';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import type { SiteAccess, SiteResponse } from '@main/game/createSiteAccess';
import { type OwnConnectionEvents, OwnConnections } from '@main/game/OwnConnections';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createServerFrame, TEST_TABLES } from '../../core/protocol/createServerFrame';

vi.mock('@core/protocol/extractProtocolCached', () => ({
  extractProtocolCached: async (fetchText: (path: string) => Promise<string>) => {
    await fetchText('');
    return TEST_TABLES;
  },
  findSiteChunk: async () => '',
}));
vi.mock('@core/map/readFloorChanges', () => ({ readFloorChanges: async () => new Set() }));
const logged = vi.hoisted(() => [] as unknown[][]);
vi.mock('@main/logging/Logger', () => {
  const record = (...details: unknown[]): void => {
    logged.push(details);
  };
  return { Logger: { info: record, warn: record, debug: record, error: record } };
});
vi.mock('@main/game/MessageRecorder', () => ({ MessageRecorder: { record: () => {} } }));

const codec = new FrameCodec(TEST_TABLES);
const TICKET = 'T'.repeat(43);
/** The socket's address carries a query, as a login might: the log must not show it. */
const WEBSOCKET_URL = `wss://w1.example/ws/1/?ticket=${TICKET}`;

class FakeSocket implements GameSocket {
  static last: FakeSocket | null = null;
  sent: GameMessage[] = [];
  binaryType = 'blob';
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(readonly url: string) {
    FakeSocket.last = this;
  }

  send(data: Uint8Array): void {
    this.sent.push(...codec.decodeClientFrame(data));
  }

  close(code?: number): void {
    this.closeWith(code ?? 1000);
  }

  closeWith(code: number): void {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.onclose?.({ code, reason: '' });
  }

  enterGame(): void {
    this.readyState = 1;
    this.onopen?.();
    this.onmessage?.({ data: createServerFrame('welcome', { playerId: 7 }).buffer });
  }

  receive({ type, ...fields }: GameMessage): void {
    this.onmessage?.({ data: createServerFrame(type, fields).buffer });
  }
}

function answer(body: unknown, status = 200): SiteResponse {
  return { status, body };
}

function createSite(characters: string[]): SiteAccess {
  return {
    callApi: vi.fn(async (method: string, path: string) =>
      method === 'GET' && path === '/api/characters'
        ? answer({ characters: characters.map((name, id) => ({ id, name })) })
        : answer({ ticket: TICKET, websocketUrl: WEBSOCKET_URL }),
    ),
    fetchText: vi.fn(async () => ''),
    fetchBytes: vi.fn(async () => new Uint8Array()),
    userAgent: () => 'test',
    isEnteringGame: () => false,
    knownCharacters: () => [],
    rememberCharacters: () => {},
    leaveGame: vi.fn(async () => {}),
  } as unknown as SiteAccess;
}

describe('OwnConnections', () => {
  let statuses: OwnConnectionStatus[];
  let connections: OwnConnections;
  let events: OwnConnectionEvents;
  let wanted: string[];
  let catalogs: string[];
  let favorites: string[];
  let returns: string[];
  let rewards: string[];

  const last = (): OwnConnectionStatus | undefined => statuses.at(-1);

  beforeEach(() => {
    FakeSocket.last = null;
    logged.length = 0;
    vi.stubGlobal('WebSocket', FakeSocket);
    statuses = [];
    wanted = [];
    catalogs = [];
    favorites = [];
    returns = [];
    rewards = [];
    events = {
      onStatus: (status) => statuses.push(status),
      onCharacter: () => {},
      onHuntReturn: (slotId, line) => returns.push(`${slotId} ${line.reason}`),
      onDailyRewardOffered: () => {},
      onDailyReward: (slotId, choices) => rewards.push(`${slotId} ${choices?.length ?? 'none'}`),
      onMapTerrain: () => {},
      onMapCreatures: () => {},
      onHunts: (slotId, hunts) => catalogs.push(`${slotId} ${hunts.length}`),
      onHuntFavorites: (slotId, huntIds) => favorites.push(`${slotId} ${huntIds?.join()}`),
      onPrey: () => {},
      onActionBar: () => {},
      onCooldowns: () => {},
      onSocial: () => {},
      onGuild: () => {},
      onSheet: () => {},
      onHuntEntry: () => {},
      onTwitchWanted: (slotId, isWanted) => wanted.push(`${slotId} ${isWanted}`),
      lootEvents: () => ({ onSetup: () => {}, onHunts: () => {} }),
    };
    connections = new OwnConnections(
      () => [
        {
          slotId: 'slot-1',
          site: createSite(['Sekional']),
        },
        {
          slotId: 'slot-2',
          site: createSite(['Brynja']),
        },
      ],
      events,
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('connects the character from its own slot only', async () => {
    await connections.connect('slot-2', 'Sekional');

    expect(last()).toMatchObject({ slotId: 'slot-2', state: 'failed' });
    expect(last()?.detail).toContain('not in this account');
    expect(FakeSocket.last).toBeNull();
  });

  it('goes into the game, and a takeover from elsewhere says so', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();
    expect(last()).toMatchObject({ slotId: 'slot-1', state: 'in-game' });

    FakeSocket.last?.closeWith(4000);
    expect(last()).toMatchObject({ state: 'closed', closedBy: 'elsewhere' });
  });

  it('logs no ticket: the sent authenticate shows its length, the socket address its query cut', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();

    const lines = JSON.stringify(logged);
    expect(FakeSocket.last?.sent).toContainEqual(expect.objectContaining({ ticket: TICKET }));
    expect(lines).toContain('→ authenticate');
    expect(lines).toContain('[redacted, 43 chars]');
    expect(lines).not.toContain(TICKET);
    expect(lines).not.toContain('?ticket');
    expect(lines).toContain('wss://w1.example/ws/1/?…');
  });

  it('keeps the socket after switching back, until the game page enters again', async () => {
    await connections.connect('slot-1', 'Sekional');
    const socket = FakeSocket.last;
    socket?.enterGame();

    connections.handBack('slot-1');
    expect(socket?.readyState).toBe(1);
    expect(connections.statuses[0]?.isMinimal).toBe(false);

    socket?.closeWith(4000);
    expect(last()).toMatchObject({ state: 'closed', closedBy: 'game-page' });
  });

  it('keeps the same socket when switched to minimal again before the page entered', async () => {
    await connections.connect('slot-1', 'Sekional');
    const socket = FakeSocket.last;
    socket?.enterGame();
    connections.handBack('slot-1');

    await connections.connect('slot-1', 'Sekional');
    expect(FakeSocket.last).toBe(socket);
    expect(connections.statuses[0]?.isMinimal).toBe(true);

    socket?.closeWith(4000);
    expect(last()).toMatchObject({ closedBy: 'elsewhere' });
  });

  it('cancels a connection still asking for its ticket', async () => {
    const connecting = connections.connect('slot-1', 'Sekional');
    connections.handBack('slot-1');
    await connecting;

    expect(last()).toMatchObject({ state: 'closed', closedBy: 'us', detail: 'cancelled' });
    expect(FakeSocket.last).toBeNull();
  });

  it('says nothing more of a connection replaced by a newer one', async () => {
    await connections.connect('slot-1', 'Sekional');
    const first = FakeSocket.last;
    first?.enterGame();

    await connections.connect('slot-1', 'Sekional');
    expect(FakeSocket.last).not.toBe(first);
    expect(first?.readyState).toBe(3);
    expect(statuses.some((status) => status.state === 'closed')).toBe(false);
    expect(connections.statuses).toHaveLength(1);
  });

  describe('a connection replaced by a newer one', () => {
    const PREY_STATE: GameMessage = {
      type: 'prey-state',
      slots: [],
      wildcards: 0,
      wildcardMax: 50,
      rerollPrice: 0,
      bonusRerollCost: 1,
      selectCost: 5,
    };
    let characters: Array<string | null>;
    let preys: unknown[];
    let terrains: unknown[];

    beforeEach(() => {
      characters = [];
      preys = [];
      terrains = [];
      events.onCharacter = (_slotId, character) => characters.push(character?.name ?? null);
      events.onPrey = (_slotId, view) => preys.push(view);
      events.onMapTerrain = (_slotId, terrain) => terrains.push(terrain);
    });

    /** In the game, with a character, a map and prey heard. */
    async function enterWithState(): Promise<FakeSocket | null> {
      await connections.connect('slot-1', 'Sekional');
      const socket = FakeSocket.last;
      socket?.enterGame();
      const tiles = [{ position: { x: 0, y: 0, z: 7 } }];
      socket?.receive({ type: 'scenario-terrain', terrainId: 'rats', tiles });
      socket?.receive({ type: 'instance-enter', scenarioId: 'rat-hunt', terrainId: 'rats' });
      socket?.receive({
        type: 'creature-appear',
        creature: { id: 7, name: 'Sekional', outfitColors: {}, outfitAddons: 0, mountId: null },
      });
      socket?.receive(PREY_STATE);

      return socket;
    }

    it('leaves no character, prey or map behind', async () => {
      await enterWithState();
      expect(characters.at(-1)).toBe('Sekional');
      expect(preys.at(-1)).toMatchObject({ prey: { slots: [] } });
      expect(terrains.at(-1)).toMatchObject({ terrainId: 'rats' });

      await connections.connect('slot-1', 'Sekional');

      expect(characters.at(-1)).toBeNull();
      expect(preys.at(-1)).toBeNull();
      expect(terrains.at(-1)).toBeNull();
      expect(connections.preyOf('slot-1')).toBeNull();
    });

    it('is not heard while its socket is still closing', async () => {
      const first = await enterWithState();
      // As a real socket: `close` only starts the handshake, and messages may still arrive.
      if (first) first.close = () => {};

      await connections.connect('slot-1', 'Sekional');
      const counts = [characters.length, preys.length, terrains.length];
      first?.receive({ type: 'scenario-terrain', terrainId: 'demons', tiles: [] });
      first?.receive({ type: 'instance-enter', scenarioId: 'demon-hunt', terrainId: 'demons' });
      first?.receive({ ...PREY_STATE, wildcards: 1 });

      expect([characters.length, preys.length, terrains.length]).toEqual(counts);
    });
  });

  describe('a move to another world', () => {
    afterEach(() => vi.useRealTimers());

    async function enterAndTransfer(): Promise<FakeSocket | null> {
      await connections.connect('slot-1', 'Sekional');
      const socket = FakeSocket.last;
      socket?.enterGame();
      vi.useFakeTimers();
      socket?.receive({ type: 'transfer-begin' });
      socket?.receive({ type: 'transfer-begin' });

      return socket;
    }

    it('connects again once the server closed the socket, with authenticate alone', async () => {
      const first = await enterAndTransfer();
      first?.closeWith(1012);
      await vi.advanceTimersByTimeAsync(5_000);

      const second = FakeSocket.last;
      expect(second).not.toBe(first);
      second?.enterGame();
      expect(second?.sent.map(({ type }) => type)).toEqual(['authenticate']);
      expect(last()).toMatchObject({ slotId: 'slot-1', state: 'in-game' });
    });

    it('stays closed when another login took the character', async () => {
      const first = await enterAndTransfer();
      first?.closeWith(4000);
      await vi.advanceTimersByTimeAsync(5_000);

      expect(FakeSocket.last).toBe(first);
    });

    it('stays closed when switched back to regular meanwhile', async () => {
      const first = await enterAndTransfer();
      first?.closeWith(1012);
      connections.handBack('slot-1');
      await vi.advanceTimersByTimeAsync(5_000);

      expect(FakeSocket.last).toBe(first);
    });
  });

  it('marks a favourite hunt with one message, only once the game said the list', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();
    const marks = () => FakeSocket.last?.sent.filter(({ type }) => type === 'set-hunt-favorites');

    connections.setHuntFavorite('slot-1', 'rat-hunt', true);
    expect(marks()).toEqual([]);

    FakeSocket.last?.receive({ type: 'hunt-favorites', huntIds: ['demon-hunt'] });
    connections.setHuntFavorite('slot-1', 'rat-hunt', true);
    connections.setHuntFavorite('slot-1', 'rat-hunt', true);
    expect(marks()).toEqual([{ type: 'set-hunt-favorites', huntIds: ['demon-hunt', 'rat-hunt'] }]);
    expect(connections.huntFavoritesOf('slot-1')).toEqual(['demon-hunt', 'rat-hunt']);
    expect(favorites).toEqual(['slot-1 demon-hunt', 'slot-1 demon-hunt,rat-hunt']);

    FakeSocket.last?.closeWith(4000);
    expect(connections.huntFavoritesOf('slot-1')).toBeNull();
    expect(favorites.at(-1)).toBe('slot-1 undefined');
  });

  it('claims the daily reward with one message a click, and forgets it with the socket', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();
    const claims = () => FakeSocket.last?.sent.filter(({ type }) => type === 'claim-daily-reward');
    const rod = { itemId: 28544, name: 'training rod', recommended: true };

    expect(connections.claimDailyReward('slot-1', rod.itemId)).toBe(false);
    FakeSocket.last?.receive({ type: 'daily-reward-offer', choices: [rod] });
    expect(connections.dailyRewardOf('slot-1')).toEqual([rod]);
    expect(claims()).toEqual([]);

    expect(connections.claimDailyReward('slot-1', 1)).toBe(false);
    expect(connections.claimDailyReward('slot-1', rod.itemId)).toBe(true);
    expect(connections.claimDailyReward('slot-1', rod.itemId)).toBe(false);
    expect(claims()).toEqual([{ type: 'claim-daily-reward', itemId: rod.itemId }]);

    FakeSocket.last?.closeWith(4000);
    expect(connections.dailyRewardOf('slot-1')).toBeNull();
    expect(connections.claimDailyReward('slot-1', rod.itemId)).toBe(false);
    expect(rewards).toEqual(['slot-1 1', 'slot-1 none']);
  });

  it('cancels the training with one message, and only while there is one', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();
    const cancels = () => FakeSocket.last?.sent.filter(({ type }) => type === 'leave-training');

    connections.leaveTraining('slot-1');
    FakeSocket.last?.receive({ type: 'training-update', active: true });
    expect(cancels()).toEqual([]);

    connections.leaveTraining('slot-1');

    expect(cancels()).toEqual([{ type: 'leave-training' }]);
  });

  it('sends one message per Bosstiary click, and no default the boss can’t have', async () => {
    await connections.connect('slot-1', 'Sekional');
    FakeSocket.last?.enterGame();
    const clicks = () => FakeSocket.last?.sent.filter(({ type }) => type.startsWith('bosstiary-'));

    connections.setBossDefault('slot-1', 'jaul', 1);
    expect(clicks()).toEqual([]);

    connections.openBosstiary('slot-1');
    const jaul = { id: 'jaul', name: 'Jaul', outfitId: 1, kills: 10, stars: 1, nextStarAt: 20 };
    FakeSocket.last?.receive({ type: 'bosstiary', points: 1, killsTotal: 10, bosses: [jaul] });
    connections.setBossDefault('slot-1', 'jaul', 2);
    connections.setBossDefault('slot-1', 'jaul', 1);

    expect(clicks()).toEqual([
      { type: 'bosstiary-request' },
      { type: 'bosstiary-pattern', bossId: 'jaul', stars: 1 },
    ]);
  });

  it('passes the hunt catalog on, and keeps it for a screen opened later', async () => {
    await connections.connect('slot-1', 'Sekional');
    expect(connections.huntsOf('slot-1')).toBeNull();

    FakeSocket.last?.receive({
      type: 'hunt-catalog',
      hunts: [{ id: 'rat-hunt', name: 'Rat Cellars', monsters: [] }],
    });
    expect(catalogs).toEqual(['slot-1 1']);
    expect(connections.huntsOf('slot-1')).toHaveLength(1);
  });

  it('asks for the Cyclopedia once per request, only while it lacks them', async () => {
    const requests = () =>
      FakeSocket.last?.sent.filter((message) => message.type === 'cyclopedia-request');
    await connections.connect('slot-1', 'Sekional');
    expect(connections.requestCyclopedia('slot-1')).toMatchObject({
      cyclopedia: null,
      isAsked: false,
    });

    FakeSocket.last?.enterGame();
    expect(requests()).toEqual([]);
    expect(connections.requestCyclopedia('slot-1')).toMatchObject({
      cyclopedia: null,
      isAsked: true,
    });
    expect(requests()).toHaveLength(1);

    cyclopediaCatalog.keep({ monsters: {}, items: {} });
    expect(connections.requestCyclopedia('slot-1')).toMatchObject({
      cyclopedia: { monsters: {} },
      isAsked: false,
    });
    expect(requests()).toHaveLength(1);
  });

  it("leaves the hunt with one message, and tells of it as the player's own leave", async () => {
    await connections.connect('slot-1', 'Sekional');
    const socket = FakeSocket.last;
    socket?.enterGame();
    socket?.receive({ type: 'hunt-catalog', hunts: [{ id: 'rat-hunt', name: 'Rat Cellars' }] });
    socket?.receive({ type: 'creature-appear', creature: { id: 7, name: 'Sekional' } });
    socket?.receive({ type: 'instance-enter', scenarioId: 'rat-hunt' });
    connections.actOnHunt('slot-1', 'rat-hunt', 0, 'leave');
    socket?.receive({ type: 'hunt-leave-pending', remainingMs: 5_000 });
    connections.actOnHunt('slot-1', 'rat-hunt', 0, 'leave');

    expect(socket?.sent.filter(({ type }) => type === 'leave-hunt')).toHaveLength(1);
    expect(returns).toEqual(['slot-1 youLeft']);
  });

  describe('Twitch', () => {
    const watching = (): GameMessage[] =>
      FakeSocket.last?.sent.filter((message) => message.type === 'twitch-watching') ?? [];

    it('wants the player once in the game, and says watching only while it plays', async () => {
      await connections.connect('slot-1', 'Sekional');
      expect(wanted).toEqual([]);

      FakeSocket.last?.enterGame();
      expect(wanted).toEqual(['slot-1 true']);
      expect(watching()).toEqual([]);

      connections.setTwitchPlaying('slot-1', true);
      connections.setTwitchPlaying('slot-1', false);
      expect(watching()).toEqual([
        { type: 'twitch-watching', on: true },
        { type: 'twitch-watching', on: false },
      ]);
    });

    it('closes the player when the player closes it, stops watching, and opens it again', async () => {
      await connections.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();
      connections.setTwitchPlaying('slot-1', true);

      connections.setTwitchClosed('slot-1', true);
      expect(wanted).toEqual(['slot-1 true', 'slot-1 false']);
      expect(watching().at(-1)).toEqual({ type: 'twitch-watching', on: false });
      expect(last()).toMatchObject({ isTwitchClosed: true, isWatchingTwitch: false });

      connections.setTwitchClosed('slot-1', false);
      expect(wanted.at(-1)).toBe('slot-1 true');
      expect(last()).toMatchObject({ isTwitchClosed: false });
    });

    it('keeps it closed for the slot across a new connection', async () => {
      connections.setTwitchClosed('slot-1', true);
      await connections.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();

      expect(wanted).toEqual([]);
      expect(last()).toMatchObject({ state: 'in-game', isTwitchClosed: true });
    });

    it("keeps each character to its own slot's player", async () => {
      await connections.connect('slot-1', 'Sekional');
      const sekional = FakeSocket.last;
      sekional?.enterGame();
      await connections.connect('slot-2', 'Brynja');
      FakeSocket.last?.enterGame();

      connections.setTwitchPlaying('slot-2', true);

      expect(watching()).toEqual([{ type: 'twitch-watching', on: true }]);
      expect(sekional?.sent.some((message) => message.type === 'twitch-watching')).toBe(false);
      expect(wanted).toEqual(['slot-1 true', 'slot-2 true']);
    });

    it('stops on switching back, and starts again back in minimal', async () => {
      await connections.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();
      connections.setTwitchPlaying('slot-1', true);

      connections.handBack('slot-1');
      expect(watching().at(-1)).toEqual({ type: 'twitch-watching', on: false });
      expect(wanted).toEqual(['slot-1 true', 'slot-1 false']);

      // Its player opens again, and says nothing until it plays again.
      await connections.connect('slot-1', 'Sekional');
      expect(watching().at(-1)).toEqual({ type: 'twitch-watching', on: false });
      connections.setTwitchPlaying('slot-1', true);
      expect(watching().at(-1)).toEqual({ type: 'twitch-watching', on: true });
      expect(wanted).toEqual(['slot-1 true', 'slot-1 false', 'slot-1 true']);
    });

    it('stops with the socket, without a word to the game', async () => {
      await connections.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();
      connections.setTwitchPlaying('slot-1', true);

      FakeSocket.last?.closeWith(4000);
      expect(watching()).toEqual([{ type: 'twitch-watching', on: true }]);
      expect(wanted).toEqual(['slot-1 true', 'slot-1 false']);
    });
  });

  describe('against the page entering the game', () => {
    function connectionsWith(site: SiteAccess): OwnConnections {
      return new OwnConnections(() => [{ slotId: 'slot-1', site }], events);
    }

    it('cancels the page entry before asking for its own ticket', async () => {
      const order: string[] = [];
      const site = createSite(['Sekional']);
      site.isEnteringGame = () => true;
      site.leaveGame = vi.fn(async () => {
        order.push('leave');
      });
      vi.mocked(site.callApi).mockImplementation(async (method: string, path: string) => {
        order.push(`${method} ${path}`);

        return method === 'GET'
          ? answer({ characters: [{ id: 0, name: 'Sekional' }] })
          : answer({ ticket: 'T'.repeat(43), websocketUrl: WEBSOCKET_URL });
      });

      await connectionsWith(site).connect('slot-1', 'Sekional');

      expect(order).toEqual(['leave', 'GET /api/characters', 'POST /api/game-tickets']);
    });

    it("uses the id from the page's own character list without asking again", async () => {
      const site = createSite(['Sekional']);
      site.knownCharacters = () => [{ id: 5, name: 'Sekional' }];

      await connectionsWith(site).connect('slot-1', 'sekional');

      expect(site.callApi).not.toHaveBeenCalledWith('GET', '/api/characters');
      expect(site.callApi).toHaveBeenCalledWith('POST', '/api/game-tickets', { characterId: 5 });
    });

    it('reads the protocol while it asks for the ticket', async () => {
      const order: string[] = [];
      const site = createSite(['Sekional']);
      site.fetchText = vi.fn(async () => {
        order.push('protocol');
        return '';
      });
      vi.mocked(site.callApi).mockImplementation(async (method: string) => {
        order.push(method);
        return method === 'GET'
          ? answer({ characters: [{ id: 0, name: 'Sekional' }] })
          : answer({ ticket: 'T'.repeat(43), websocketUrl: WEBSOCKET_URL });
      });

      await connectionsWith(site).connect('slot-1', 'Sekional');

      expect(order.indexOf('protocol')).toBeGreaterThan(-1);
      expect(order.indexOf('protocol')).toBeLessThan(order.indexOf('POST'));
    });

    it('leaves a page that is in the game alone', async () => {
      const site = createSite(['Sekional']);

      await connectionsWith(site).connect('slot-1', 'Sekional');

      expect(site.leaveGame).not.toHaveBeenCalled();
    });

    it('asks again while the last session is still being saved', async () => {
      vi.useFakeTimers();
      const site = createSite(['Sekional']);
      let tickets = 0;
      vi.mocked(site.callApi).mockImplementation(async (method: string) => {
        if (method === 'GET') return answer({ characters: [{ id: 0, name: 'Sekional' }] });

        tickets += 1;

        return tickets === 1
          ? answer({ error: 'Your last session is still being saved, one moment.' }, 409)
          : answer({ ticket: 'T'.repeat(43), websocketUrl: WEBSOCKET_URL });
      });

      const connecting = connectionsWith(site).connect('slot-1', 'Sekional');
      await vi.advanceTimersByTimeAsync(1_500);
      await connecting;
      vi.useRealTimers();

      expect(tickets).toBe(2);
      expect(FakeSocket.last).not.toBeNull();
    });

    it('asks for the site page when it wants its check', async () => {
      const site = createSite(['Sekional']);
      vi.mocked(site.callApi).mockImplementation(async (method: string) =>
        method === 'GET'
          ? answer({ characters: [{ id: 0, name: 'Sekional' }] })
          : answer({ challengeRequired: true }, 403),
      );

      await connectionsWith(site).connect('slot-1', 'Sekional');

      expect(last()).toMatchObject({ state: 'failed', needsSite: true });
      expect(FakeSocket.last).toBeNull();
    });

    it('asks for the site page when the page has no fingerprint yet', async () => {
      const { NeedsSiteError } = await import('@main/game/NeedsSiteError');
      const site = createSite(['Sekional']);
      vi.mocked(site.callApi).mockRejectedValue(
        new NeedsSiteError("the page hasn't called the site's API yet"),
      );

      await connectionsWith(site).connect('slot-1', 'Sekional');

      expect(last()).toMatchObject({ state: 'failed', needsSite: true });
    });
  });

  describe('with the page closed', () => {
    let site: SiteAccess;
    let isPageOpen: boolean;
    let closing: OwnConnections;
    const callWithoutPage = vi.fn<SiteAccess['callApi']>();

    /** In the game once through the page, which then closes, and the socket after it. */
    beforeEach(async () => {
      callWithoutPage.mockReset();
      site = createSite(['Sekional']);
      site.knownCharacters = () => [{ id: 5, name: 'Sekional' }];
      site.callApiWithoutPage = callWithoutPage;
      isPageOpen = true;
      // As the window: the page is open exactly while the connection needs it.
      events.onStatus = (status) => {
        statuses.push(status);
        isPageOpen = status.needsPage;
      };
      closing = new OwnConnections(() => (isPageOpen ? [{ slotId: 'slot-1', site }] : []), events);
      await closing.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();
      FakeSocket.last?.closeWith(1006);
      FakeSocket.last = null;
      vi.mocked(site.callApi).mockClear();
    });

    it('leaves the page closed once the socket is gone', () => {
      expect(last()).toMatchObject({ state: 'closed', needsPage: false });
    });

    it('gets the ticket without opening it', async () => {
      callWithoutPage.mockResolvedValue(
        answer({ ticket: 'T'.repeat(43), websocketUrl: WEBSOCKET_URL }),
      );
      statuses = [];

      await closing.connect('slot-1', 'Sekional');

      expect(callWithoutPage.mock.calls).toEqual([
        ['POST', '/api/game-tickets', { characterId: 5 }],
      ]);
      expect(site.callApi).not.toHaveBeenCalled();
      expect(statuses.some(({ needsPage }) => needsPage)).toBe(false);
      expect(FakeSocket.last).not.toBeNull();
    });

    it.each([
      { case: 'a site check', reply: async () => answer({ challengeRequired: true }, 403) },
      { case: 'another refusal', reply: async () => answer(null, 403) },
      {
        case: 'no fingerprint, or another error',
        reply: async () => {
          throw new Error('nothing');
        },
      },
    ])('opens it and asks through it after $case', async ({ reply }) => {
      callWithoutPage.mockImplementation(reply);

      await closing.connect('slot-1', 'Sekional');

      expect(callWithoutPage).toHaveBeenCalledTimes(1);
      expect(site.callApi).toHaveBeenCalledTimes(1);
      expect(FakeSocket.last).not.toBeNull();
      FakeSocket.last?.enterGame();
      expect(last()).toMatchObject({ state: 'in-game', needsPage: false });
    });

    it('asks through it on the next click when the socket never got into the game', async () => {
      callWithoutPage.mockResolvedValue(
        answer({ ticket: 'T'.repeat(43), websocketUrl: WEBSOCKET_URL }),
      );
      await closing.connect('slot-1', 'Sekional');
      FakeSocket.last?.closeWith(1008);

      await closing.connect('slot-1', 'Sekional');

      expect(callWithoutPage).toHaveBeenCalledTimes(1);
      expect(site.callApi).toHaveBeenCalledTimes(1);
    });

    it.each([
      Object.assign(new Error('net::ERR_INTERNET_DISCONNECTED'), { name: 'Error' }),
      Object.assign(new Error('aborted due to timeout'), { name: 'TimeoutError' }),
    ])('stays failed, the page closed, without a network: $message', async (error) => {
      callWithoutPage.mockRejectedValueOnce(error);
      statuses = [];

      await closing.connect('slot-1', 'Sekional');

      expect(site.callApi).not.toHaveBeenCalled();
      expect(last()).toMatchObject({ state: 'failed', needsSite: false, needsPage: false });
      expect(statuses.some(({ needsPage }) => needsPage)).toBe(false);

      callWithoutPage.mockResolvedValue(answer({ ticket: TICKET, websocketUrl: WEBSOCKET_URL }));
      await closing.connect('slot-1', 'Sekional');
      FakeSocket.last?.enterGame();
      expect(last()).toMatchObject({ state: 'in-game', needsPage: false });
    });

    it('closes a silent socket, and still asks without the page next time', async () => {
      callWithoutPage.mockResolvedValue(answer({ ticket: TICKET, websocketUrl: WEBSOCKET_URL }));
      vi.useFakeTimers();
      await closing.connect('slot-1', 'Sekional');
      const socket = FakeSocket.last;
      if (socket) socket.readyState = 1;
      socket?.onopen?.();

      await vi.advanceTimersByTimeAsync(20_000);
      vi.useRealTimers();
      expect(last()).toMatchObject({ state: 'closed', closedBy: 'network', needsPage: false });

      await closing.connect('slot-1', 'Sekional');
      expect(callWithoutPage).toHaveBeenCalledTimes(2);
      expect(site.callApi).not.toHaveBeenCalled();
    });

    it('does not ask twice when the site limits the rate', async () => {
      callWithoutPage.mockResolvedValue(answer({ error: 'too many requests' }, 429));

      await closing.connect('slot-1', 'Sekional');

      expect(site.callApi).not.toHaveBeenCalled();
      expect(last()).toMatchObject({ state: 'failed', needsSite: false, needsPage: false });
    });

    it('opens it for regular mode, and asks through it from there', async () => {
      closing.handBack('slot-1');
      expect(last()).toMatchObject({ state: 'closed', needsPage: true });

      await closing.connect('slot-1', 'Sekional');

      expect(callWithoutPage).not.toHaveBeenCalled();
      expect(site.callApi).toHaveBeenCalledTimes(1);
    });

    it('stays closed when the player cancels before the refusal', async () => {
      callWithoutPage.mockImplementation(async () => {
        closing.disconnect('slot-1', 'cancelled');

        return answer(null, 403);
      });

      await closing.connect('slot-1', 'Sekional');

      expect(site.callApi).not.toHaveBeenCalled();
      expect(last()).toMatchObject({ state: 'closed', needsPage: false });
    });
  });

  describe('the Character screen’s sheet', () => {
    const SELF = { id: 7, name: 'Sekional', outfitColors: {}, outfitAddons: 0, mountId: null };
    const appear = (outfitId: number): GameMessage => ({
      type: 'creature-appear',
      creature: { ...SELF, outfitId },
    });
    const sentOutfits = (): unknown[] => sheets.map((sheet) => sheet?.outfit?.outfitId ?? null);
    let sheets: Array<CharacterSheet | null>;
    let socket: FakeSocket | null;
    let setups: number;

    beforeEach(async () => {
      sheets = [];
      setups = 0;
      events.lootEvents = () => ({ onSetup: () => (setups += 1), onHunts: () => {} });
      events.onSheet = (_slotId, sheet) => sheets.push(sheet);
      await connections.connect('slot-1', 'Sekional');
      socket = FakeSocket.last;
      vi.useFakeTimers();
      socket?.enterGame();
      vi.advanceTimersByTime(100);
      sheets.length = 0;
      setups = 0;
    });

    afterEach(() => vi.useRealTimers());

    it('is checked once for a burst of messages, with what the last one said', () => {
      socket?.receive(appear(128));
      socket?.receive(appear(129));
      vi.advanceTimersByTime(99);
      expect(sheets).toEqual([]);

      socket?.receive(appear(130));
      vi.advanceTimersByTime(1);
      expect(sentOutfits()).toEqual([130]);

      socket?.receive(appear(131));
      vi.advanceTimersByTime(100);
      expect(sentOutfits()).toEqual([130, 131]);
    });

    it('is still checked when the last message changes the map', () => {
      socket?.receive(appear(128));
      socket?.receive({ type: 'instance-enter', scenarioId: 'rat-hunt', terrainId: 'rats' });
      vi.advanceTimersByTime(100);

      expect(sentOutfits()).toEqual([128]);
    });

    it('follows the player’s own click at once', () => {
      socket?.receive({ type: 'instance-enter', scenarioId: 'main-city' });
      socket?.receive(appear(128));
      vi.advanceTimersByTime(100);
      sheets.length = 0;

      connections.openDepot('slot-1');
      expect(sheets).toHaveLength(1);
    });

    it('is not told after the socket closed', () => {
      socket?.receive(appear(128));
      connections.disconnect('slot-1');
      vi.advanceTimersByTime(500);

      expect(sheets).toEqual([null]);
      expect(connections.sheetOf('slot-1')).toBeNull();
    });

    it('leaves the loot choices to follow every message', () => {
      socket?.receive({ type: 'instance-enter', scenarioId: 'rat-hunt' });

      expect(setups).toBeGreaterThan(0);
      expect(sheets).toEqual([]);
    });
  });
});
