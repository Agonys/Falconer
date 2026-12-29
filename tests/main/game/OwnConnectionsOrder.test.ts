import type { GameMessage } from '@core/protocol/messageTypes';
import type { SiteAccess } from '@main/game/createSiteAccess';
import type { OwnConnectionEvents } from '@main/game/own/OwnConnection';
import { OwnConnections } from '@main/game/own/OwnConnections';
import { TEST_TABLES } from '@tests/core/protocol/createServerFrame';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { answer, createSite, FakeSocket } from './fakeGame';

/** What happens first when a connection is replaced, closed, cancelled or moved. */

vi.mock('@core/protocol/extractProtocolCached', () => ({
  extractProtocolCached: async () => TEST_TABLES,
  findSiteChunk: async () => '',
}));
vi.mock('@core/map/readFloorChanges', () => ({ readFloorChanges: async () => new Set() }));
vi.mock('@main/logging/Logger', () => ({
  Logger: { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} },
}));
vi.mock('@main/game/MessageRecorder', () => ({ MessageRecorder: { record: () => {} } }));

/** What the window and Twitch were told, and the sockets closed, in order. */
let order: string[];
let site: SiteAccess;
let events: OwnConnectionEvents;
let connections: OwnConnections;

beforeEach(() => {
  FakeSocket.last = null;
  order = [];
  vi.stubGlobal('WebSocket', FakeSocket);
  site = createSite(['Sekional']);
  events = {
    onStatus: ({ state }) => order.push(`status ${state}`),
    onCharacter: (_slotId, character) => order.push(`character ${character?.name ?? null}`),
    onHuntReturn: () => {},
    onDailyRewardOffered: () => {},
    onView: (_slotId, name, view) => {
      if (name === 'prey') order.push(view ? 'prey' : 'prey null');
    },
    onTwitchWanted: (_slotId, isWanted) => order.push(`twitch wanted ${isWanted}`),
    onMapTerrain: (_slotId, terrain) => order.push(`terrain ${terrain?.terrainId ?? null}`),
    onMapCreatures: (_slotId, creatures) => order.push(`creatures ${creatures.length}`),
    lootEvents: () => ({ onSetup: () => {}, onHunts: () => {} }),
  };
  connections = new OwnConnections(() => [{ slotId: 'slot-1', site }], events);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const PREY_STATE: GameMessage = {
  type: 'prey-state',
  slots: [],
  wildcards: 0,
  wildcardMax: 50,
  rerollPrice: 0,
  bonusRerollCost: 1,
  selectCost: 5,
};

const appear = (id: number): GameMessage => ({
  type: 'creature-appear',
  creature: { id, name: 'Sekional', position: { x: 0, y: 0, z: 7 } },
});

async function enter(): Promise<FakeSocket> {
  await connections.connect('slot-1', 'Sekional');
  const socket = FakeSocket.last;
  if (!socket) throw new Error('no socket');
  socket.enterGame();

  return socket;
}

/** Each entry once: a status told twice over says nothing about the order. */
const firstOfEach = (): string[] => [...new Set(order)];

it('tells the old views gone, then its player, then closes its socket, then connects', async () => {
  const first = await enter();
  first.receive(appear(7));
  first.receive(PREY_STATE);
  const close = first.close.bind(first);
  first.close = () => {
    order.push('old socket closed');
    close();
  };
  order.length = 0;

  const replacing = connections.connect('slot-1', 'Sekional');

  const wanted = [
    'character null',
    'prey null',
    'twitch wanted false',
    'old socket closed',
    'status finding',
  ];
  expect(firstOfEach().filter((entry) => wanted.includes(entry))).toEqual(wanted);
  expect(order).not.toContain('status closed');
  await replacing;
});

it('tells a closed socket, then its player, then the views gone', async () => {
  const socket = await enter();
  socket.receive(appear(7));
  socket.receive(PREY_STATE);
  order.length = 0;

  socket.closeWith(4000);

  expect(firstOfEach()).toEqual([
    'status closed',
    'twitch wanted false',
    'character null',
    'terrain null',
    'creatures 0',
    'prey null',
  ]);
});

it('opens one socket when a second connect overtakes the first', async () => {
  const sockets: FakeSocket[] = [];
  vi.stubGlobal(
    'WebSocket',
    class extends FakeSocket {
      constructor(url: string) {
        super(url);
        sockets.push(this);
      }
    },
  );

  await Promise.all([
    connections.connect('slot-1', 'Sekional'),
    connections.connect('slot-1', 'Sekional'),
  ]);

  expect(sockets).toHaveLength(1);
});

describe.each([
  ['disconnected', () => connections.disconnect('slot-1')],
  ['replaced', () => void connections.connect('slot-1', 'Somebody')],
])('a connect %s while the site still saves the session', (_how, stop) => {
  it('asks for its ticket no more', async () => {
    vi.useFakeTimers();
    let tickets = 0;
    vi.mocked(site.callApi).mockImplementation(async (method: string) => {
      if (method === 'GET') return answer({ characters: [{ id: 0, name: 'Sekional' }] });

      tickets += 1;

      return answer({ error: 'Your last session is still being saved, one moment.' }, 409);
    });
    const connecting = connections.connect('slot-1', 'Sekional');
    await vi.advanceTimersByTimeAsync(300);
    expect(tickets).toBe(2);

    stop();
    await vi.advanceTimersByTimeAsync(20_000);
    await connecting;

    expect(tickets).toBe(2);
    expect(FakeSocket.last).toBeNull();
  });
});

describe('a move to another world', () => {
  async function moveAndClose(): Promise<FakeSocket> {
    const socket = await enter();
    vi.useFakeTimers();
    socket.receive({ type: 'transfer-begin' });
    socket.closeWith(1012);

    return socket;
  }

  it('is not reconnected once disconnected meanwhile', async () => {
    const first = await moveAndClose();
    connections.disconnect('slot-1');
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeSocket.last).toBe(first);
  });

  it('is not reconnected again after a click connected meanwhile', async () => {
    await moveAndClose();
    await connections.connect('slot-1', 'Sekional');
    const second = FakeSocket.last;
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeSocket.last).toBe(second);
  });

  it('is reconnected 2.5 s after the socket closed, not before', async () => {
    const first = await moveAndClose();
    await vi.advanceTimersByTimeAsync(2_499);
    expect(FakeSocket.last).toBe(first);

    await vi.advanceTimersByTimeAsync(1);
    expect(FakeSocket.last).not.toBe(first);
  });
});

describe('the Map', () => {
  async function enterInstance(): Promise<FakeSocket> {
    const socket = await enter();
    const tiles = [{ position: { x: 0, y: 0, z: 7 } }];
    order.length = 0;
    socket.receive({ type: 'scenario-terrain', terrainId: 'rats', tiles });
    socket.receive({ type: 'instance-enter', scenarioId: 'rat-hunt', terrainId: 'rats' });

    return socket;
  }

  const mapTold = (): string[] => order.filter((entry) => /^(terrain|creatures) /.test(entry));

  it('tells the terrain with its creatures at once, then the creatures every 40 ms', async () => {
    vi.useFakeTimers();
    const socket = await enterInstance();
    expect(mapTold()).toEqual(['terrain rats', 'creatures 0']);

    socket.receive(appear(1));
    socket.receive(appear(2));
    vi.advanceTimersByTime(39);
    expect(mapTold()).toHaveLength(2);

    vi.advanceTimersByTime(1);
    expect(mapTold()).toEqual(['terrain rats', 'creatures 0', 'creatures 2']);
  });

  it('tells the terrain again once the stairs are read, 3 s after the character is in', async () => {
    vi.useFakeTimers();
    await enterInstance();

    await vi.advanceTimersByTimeAsync(2_999);
    expect(mapTold().filter((entry) => entry === 'terrain rats')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);

    expect(mapTold().filter((entry) => entry === 'terrain rats')).toHaveLength(2);
  });

  it('tells no creatures and no stairs of a connection closed meanwhile', async () => {
    vi.useFakeTimers();
    const socket = await enterInstance();
    socket.receive(appear(1));
    socket.closeWith(4000);
    order.length = 0;

    await vi.advanceTimersByTimeAsync(5_000);

    expect(order).toEqual([]);
    expect(connections.mapOf('slot-1')).toEqual({ terrain: null, creatures: [] });
  });
});
