import { messageProblems } from '@core/messages/MessageProblems';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import { type OwnConnectionEvents, OwnConnections } from '@main/game/OwnConnections';
import { toActionBarView } from '@main/game/toActionBarView';
import { createGuild } from '@tests/core/guild/guildInfo';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TEST_TABLES } from '../../core/protocol/createServerFrame';
import { createSite, FakeSocket } from './fakeGame';

vi.mock('@core/protocol/extractProtocolCached', () => ({
  extractProtocolCached: async () => TEST_TABLES,
  findSiteChunk: async () => '',
}));
vi.mock('@core/map/readFloorChanges', () => ({ readFloorChanges: async () => new Set() }));
vi.mock('@main/logging/Logger', () => ({
  Logger: { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} },
}));
vi.mock('@main/game/MessageRecorder', () => ({ MessageRecorder: { record: () => {} } }));
vi.mock('@main/game/ActionCatalogReader', () => ({
  actionCatalogReader: { read: async () => ({ actions: [{ id: 'test-heal' }] }) },
}));
vi.mock('@main/game/toActionBarView', async (load) => {
  const actual = await load<typeof import('@main/game/toActionBarView')>();

  return { toActionBarView: vi.fn(actual.toActionBarView) };
});

const HUNT = {
  id: 'rat-hunt',
  name: 'Rats',
  description: '',
  monsters: [],
  portraitIndex: 0,
  loot: [],
  tiers: [{ index: 0, name: 'Cautious', monsterCount: 2, monsterIndexes: [], loot: [] }],
  bests: { solo: null, party: null },
};

/** A character every click has something to do for. */
function fillState(state: SessionState): void {
  state.scenarioId = 'main-city';
  state.gold = 1_000_000_000;
  state.dailyReward = {
    choices: [{ itemId: 1, name: 'training rod', recommended: true }],
    claimSentAt: null,
  };
  state.actionBar = {
    slots: [{ spellId: 'test-heal', conditions: [] }, null],
    managed: false,
    blocked: [],
  };
  state.actionBarSets = { names: ['Default', 'Bosses'], active: 1 };
  state.battleStance = {} as SessionState['battleStance'];
  state.isGuildKnown = true;
  state.guild = { expeditions: null, details: createGuild() };
  state.social = { ...state.social, friends: [] };
  state.prey = { slots: [] } as unknown as SessionState['prey'];
  state.cooldowns = { groups: { healing: 1 }, actions: {} } as unknown as SessionState['cooldowns'];
  state.huntFavorites = [];
  state.hunts = [HUNT];
  state.huntEntry = {
    ...state.huntEntry,
    partyInvite: { fromId: 2, fromName: 'Aster', members: [] },
    refusal: 'no',
  };
  state.dailyBossRoom = {
    roomId: 'room',
    bossId: 'jaul',
    isPublic: true,
    hasPassword: false,
    isDeparting: false,
    seats: 2,
    hostId: 1,
    youId: 7,
    members: [],
  };
  state.dailyBossInvite = {
    roomId: 'other',
    bossId: 'jaul',
    fromName: 'Aster',
    expiresAt: 0,
    raisedAt: 0,
  };
  state.bosstiary = {
    points: 1,
    killsTotal: 10,
    bosses: [{ id: 'jaul', name: 'Jaul', outfitId: 1, kills: 10, stars: 1, nextStarAt: 20 }],
  } as unknown as SessionState['bosstiary'];
  state.bestiary = { rat: 1_000_000 };
  state.inventory = {
    equipment: {},
    backpack: [{ uid: 5, kindId: 1, itemId: 1, count: 1, stats: {} as never }],
    satchel: [],
  };
  state.depot = { slots: [], sortCategories: [], sortReadyAt: null, chest: null };
  state.dispatch = { ...state.dispatch, preview: {} as never };
}

type Click = (connections: OwnConnections) => unknown;

/** Every click: the message it sends for the character above, or none. */
const CLICKS: Array<[name: string, sends: string | null, click: Click]> = [
  [
    'requestCyclopedia',
    'cyclopedia-request',
    (own) => {
      const get = vi.spyOn(cyclopediaCatalog, 'get').mockReturnValue(null);
      own.requestCyclopedia('slot-1');
      get.mockRestore();
    },
  ],
  ['claimDailyReward', 'claim-daily-reward', (own) => own.claimDailyReward('slot-1', 1)],
  [
    'editActionBar',
    'set-action-slot',
    (own) => own.editActionBar('slot-1', { slot: 0, actionId: 'test-heal', change: null }),
  ],
  [
    'clickActionSet',
    'select-action-bar-preset',
    (own) => own.clickActionSet('slot-1', { kind: 'switch', index: 0, name: 'Default' }),
  ],
  [
    'saveActionBarOrder',
    'import-action-bar',
    (own) =>
      own.saveActionBarOrder('slot-1', {
        setName: 'Bosses',
        actionIds: ['test-heal', null],
        order: [null, 0],
      }),
  ],
  ['actOnSocial', 'party-leave', (own) => own.actOnSocial('slot-1', { type: 'party-leave' })],
  [
    'actOnGuild',
    'guild-chat-history-request',
    (own) => own.actOnGuild('slot-1', { type: 'read-chat' }),
  ],
  ['openBosstiary', 'bosstiary-request', (own) => own.openBosstiary('slot-1')],
  ['openDailyBosses', 'daily-boss-open', (own) => own.openDailyBosses('slot-1')],
  ['createBossRoom', 'daily-boss-create', (own) => own.createBossRoom('slot-1', 'jaul', true)],
  ['joinBossRoom', 'daily-boss-join', (own) => own.joinBossRoom('slot-1', 'jaul', 'room')],
  ['leaveBossRoom', 'daily-boss-leave', (own) => own.leaveBossRoom('slot-1')],
  [
    'askBossRoom',
    'daily-boss-ready',
    (own) => own.askBossRoom('slot-1', { type: 'ready', isReady: true }),
  ],
  [
    'answerBossNotice, join',
    'daily-boss-join',
    (own) => own.answerBossNotice('slot-1', 'join-invite'),
  ],
  ['answerBossNotice, dismissed', null, (own) => own.answerBossNotice('slot-1', 'decline-invite')],
  ['setBossDefault', 'bosstiary-pattern', (own) => own.setBossDefault('slot-1', 'jaul', 1)],
  ['unlockBestiaryStage', 'bestiary-unlock', (own) => own.unlockBestiaryStage('slot-1', 'rat')],
  ['pickPrey', 'prey-pick', (own) => own.pickPrey('slot-1', 0, 0)],
  ['rerollPreyList', 'prey-list-reroll', (own) => own.rerollPreyList('slot-1', 0)],
  [
    'clickItem',
    'set-sell-lock',
    (own) =>
      own.clickItem(
        'slot-1',
        { place: { container: 'backpack', index: 0 }, uid: 5 },
        { type: 'lock-sell', isLocked: true },
      ),
  ],
  ['leaveTraining', 'leave-training', (own) => own.leaveTraining('slot-1')],
  ['openDepot', 'depot-open', (own) => own.openDepot('slot-1')],
  ['closeDepot', 'depot-close', (own) => own.closeDepot('slot-1')],
  ['sortDepot', 'sort-depot', (own) => own.sortDepot('slot-1', [])],
  [
    'clickAccountChest',
    'account-chest',
    (own) => own.clickAccountChest('slot-1', { type: 'open' }),
  ],
  [
    'clickLoot',
    'quick-sell-configure',
    (own) => own.clickLoot('slot-1', { type: 'mark', itemId: 1, destination: null }),
  ],
  ['dispatchLoot', 'shop-quick-sell', (own) => own.dispatchLoot('slot-1')],
  ['skipHuntSell', 'hunt-sell-skip', (own) => own.skipHuntSell('slot-1')],
  [
    'setSellRules',
    'set-hunt-sell-rules',
    (own) => own.setSellRules('slot-1', { onCapacityFull: true, everyHalfHour: false }),
  ],
  [
    'setHuntFavorite',
    'set-hunt-favorites',
    (own) => own.setHuntFavorite('slot-1', 'rat-hunt', true),
  ],
  ['actOnHunt', 'start-hunt', (own) => own.actOnHunt('slot-1', 'rat-hunt', 0, 'start')],
  [
    'answerHuntEntry, accepted',
    'party-respond',
    (own) => own.answerHuntEntry('slot-1', 'accept-party'),
  ],
  ['answerHuntEntry, dismissed', null, (own) => own.answerHuntEntry('slot-1', 'dismiss-refusal')],
  ['openTwitch', 'twitch-open', (own) => own.openTwitch('slot-1')],
  ['setTwitchBroadcast', 'twitch-broadcast', (own) => own.setTwitchBroadcast('slot-1', true)],
];

/** Changes nothing a click reads: only has the views look at the state. */
const NUDGE: GameMessage = { type: 'training-update', active: true };

let connections: OwnConnections;
/** What the window was told, but for the connection's status. */
let told: Array<[view: string, value: unknown]>;
/** What threw, by view. */
let problems: string[];
let events: OwnConnectionEvents;

function record(view: string): (slotId: string, value: unknown) => void {
  return (_slotId, value) => told.push([view, value]);
}

beforeEach(() => {
  FakeSocket.last = null;
  told = [];
  problems = [];
  // A fresh count, so that each test is reported its own problems.
  (messageProblems as unknown as { counts: Map<string, number> }).counts.clear();
  messageProblems.report = ({ type }) => problems.push(type);
  vi.stubGlobal('WebSocket', FakeSocket);
  events = {
    onStatus: () => {},
    onCharacter: record('character'),
    onHuntReturn: () => {},
    onDailyRewardOffered: () => {},
    onDailyReward: record('dailyReward'),
    onTwitchWanted: () => {},
    onMapTerrain: record('mapTerrain'),
    onMapCreatures: record('mapCreatures'),
    onHunts: record('hunts'),
    onHuntFavorites: record('huntFavorites'),
    onPrey: record('prey'),
    onActionBar: record('actionBar'),
    onCooldowns: record('cooldowns'),
    onSocial: record('social'),
    onGuild: record('guild'),
    onSheet: record('sheet'),
    onHuntEntry: record('huntEntry'),
    lootEvents: () => ({
      onSetup: (setup) => told.push(['lootSetup', setup]),
      onHunts: (hunts) => told.push(['lootHunts', hunts]),
    }),
  };
  connections = new OwnConnections(
    () => [{ slotId: 'slot-1', site: createSite(['Sekional']) }],
    events,
  );
  cyclopediaCatalog.keep({
    monsters: { rat: { killsRequired: 10, experience: 5 } },
    items: {},
  } as never);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function stateOf(): SessionState {
  const inner = connections as unknown as {
    connections: Map<string, { session: { snapshot: SessionState } }>;
  };
  const state = inner.connections.get('slot-1')?.session.snapshot;
  if (!state) throw new Error('not connected');

  return state;
}

async function enter(): Promise<FakeSocket> {
  await connections.connect('slot-1', 'Sekional');
  const socket = FakeSocket.last;
  if (!socket) throw new Error('no socket');
  socket.enterGame();

  return socket;
}

/** In the game with every view told. */
async function enterWithEverything(): Promise<FakeSocket> {
  const socket = await enter();
  fillState(stateOf());
  socket.receive(NUDGE);
  vi.advanceTimersByTime(100);

  return socket;
}

const messagesOf = (socket: FakeSocket): string[] =>
  socket.sent.map(({ type }) => type).filter((type) => type !== 'authenticate');

describe.each(CLICKS)('the click %s', (_name, sends, click) => {
  it('sends at most one message', async () => {
    const socket = await enterWithEverything();

    await click(connections);

    expect(messagesOf(socket)).toEqual(sends ? [sends] : []);
    expect(problems).toEqual([]);
  });

  it('sends and tells nothing once the connection closed', async () => {
    const socket = await enterWithEverything();
    socket.closeWith(4000);
    told.length = 0;

    await click(connections);
    vi.advanceTimersByTime(500);

    expect(messagesOf(socket)).toEqual([]);
    expect(told).toEqual([]);
  });

  it('sends and tells nothing of a connection replaced by a newer one', async () => {
    const first = await enterWithEverything();
    await connections.connect('slot-1', 'Sekional');
    told.length = 0;

    await click(connections);
    vi.advanceTimersByTime(500);

    expect(messagesOf(first)).toEqual([]);
    expect(FakeSocket.last && messagesOf(FakeSocket.last)).toEqual([]);
    expect(told).toEqual([]);
  });

  it('tells nothing once handed back to the page', async () => {
    const socket = await enterWithEverything();
    connections.handBack('slot-1');
    told.length = 0;

    await click(connections);
    vi.advanceTimersByTime(500);

    // The one exception: the Cyclopedia is also asked for while handed back.
    const isAllowed = sends === 'cyclopedia-request';
    expect(messagesOf(socket)).toEqual(isAllowed ? [sends] : []);
    expect(told).toEqual([]);
  });
});

it('sends no order clicked on a connection replaced while the actions were read', async () => {
  const first = await enterWithEverything();
  const saving = connections.saveActionBarOrder('slot-1', {
    setName: 'Bosses',
    actionIds: ['test-heal', null],
    order: [null, 0],
  });
  const replacing = connections.connect('slot-1', 'Sekional');

  expect(await saving).toBe(false);
  await replacing;
  expect(messagesOf(first)).toEqual([]);
});

/** Each view's value once the connection is gone. */
const CLEARED = {
  character: null,
  dailyReward: null,
  mapTerrain: null,
  mapCreatures: [],
  huntFavorites: null,
  prey: null,
  actionBar: null,
  cooldowns: null,
  social: null,
  guild: null,
  sheet: null,
  huntEntry: null,
  lootHunts: null,
  lootSetup: null,
};

function lastTold(): Record<string, unknown> {
  return Object.fromEntries(told);
}

function expectCleared(): void {
  // The hunt catalog is the one view kept.
  const { hunts: _hunts, ...views } = lastTold();
  expect(views).toEqual(CLEARED);
  expect([
    connections.dailyRewardOf('slot-1'),
    connections.preyOf('slot-1'),
    connections.actionBarOf('slot-1'),
    connections.socialOf('slot-1'),
    connections.guildOf('slot-1'),
    connections.sheetOf('slot-1'),
    connections.huntEntryOf('slot-1'),
    connections.huntFavoritesOf('slot-1'),
    connections.mapOf('slot-1').terrain,
  ]).toEqual(Array(9).fill(null));
}

describe('a connection gone', () => {
  async function enterAndFill(): Promise<FakeSocket> {
    const socket = await enterWithEverything();
    socket.receive({ type: 'creature-appear', creature: { id: 7, name: 'Sekional' } });
    vi.advanceTimersByTime(1_000);
    for (const view of Object.keys(CLEARED)) {
      if (view === 'mapTerrain' || view === 'mapCreatures') continue;
      expect(lastTold()[view], view).toBeTruthy();
    }

    return socket;
  }

  it('leaves no view once closed', async () => {
    (await enterAndFill()).closeWith(4000);

    expectCleared();
  });

  it('leaves no view once replaced', async () => {
    await enterAndFill();
    await connections.connect('slot-1', 'Sekional');

    expectCleared();
  });

  it('clears the other views when one throws', async () => {
    const socket = await enterAndFill();
    events.onPrey = () => {
      throw new Error('broken');
    };

    socket.closeWith(4000);

    expect(lastTold().sheet).toBeNull();
    expect(lastTold().lootSetup).toBeNull();
    expect(problems).toEqual(['view prey']);
  });
});

describe('a view that throws', () => {
  afterEach(() => vi.mocked(toActionBarView).mockReset());

  it('is logged by its name, and the views after it are still told', async () => {
    vi.mocked(toActionBarView).mockImplementation(() => {
      throw new Error('broken');
    });

    await enterWithEverything();

    expect(lastTold()).toMatchObject({ huntFavorites: [], huntEntry: {}, sheet: {} });
    expect(lastTold().lootSetup).toBeTruthy();
    expect(problems).toEqual(['view action bar']);
  });

  it('leaves the sheet when the loot choices throw', async () => {
    events.lootEvents = () => ({
      onHunts: () => {},
      onSetup: () => {
        throw new Error('broken');
      },
    });

    await enterWithEverything();

    expect(lastTold().sheet).toBeTruthy();
    expect(problems).toEqual(['view loot']);
  });
});
