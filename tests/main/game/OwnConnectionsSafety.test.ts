import { messageProblems } from '@core/messages/MessageProblems';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { toActionBarView } from '@main/game/actionBar/toActionBarView';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import { type AreaServices, createAreaServices } from '@main/game/createAreaServices';
import type { OwnConnectionEvents } from '@main/game/own/OwnConnection';
import { OwnConnections } from '@main/game/own/OwnConnections';
import { createGuild } from '@tests/core/guild/guildInfo';
import { TEST_TABLES } from '@tests/core/protocol/createServerFrame';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSite, FakeSocket, onViews, type ViewListeners } from './fakeGame';

vi.mock('@core/protocol/extractProtocolCached', () => ({
  extractProtocolCached: async () => TEST_TABLES,
  findSiteChunk: async () => '',
}));
vi.mock('@core/map/readFloorChanges', () => ({ readFloorChanges: async () => new Set() }));
vi.mock('@main/logging/Logger', () => ({
  Logger: { info: () => {}, warn: () => {}, debug: () => {}, error: () => {} },
}));
vi.mock('@main/game/MessageRecorder', () => ({ MessageRecorder: { record: () => {} } }));
vi.mock('@main/game/actionBar/ActionCatalogReader', () => ({
  actionCatalogReader: { read: async () => ({ actions: [{ id: 'test-heal' }] }) },
}));
vi.mock('@main/game/actionBar/toActionBarView', async (load) => {
  const actual = await load<typeof import('@main/game/actionBar/toActionBarView')>();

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
  state.battleSettings = {
    stance: 'balanced',
    movement: 'chase',
    keepDistance: 3,
    targetStrategy: 'nearest',
  };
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

type Click = (game: AreaServices) => unknown;

/** Every click: the message it sends for the character above, or none. */
const CLICKS: Array<[name: string, sends: string | null, click: Click]> = [
  [
    'requestCyclopedia',
    'cyclopedia-request',
    (game) => {
      const get = vi.spyOn(cyclopediaCatalog, 'get').mockReturnValue(null);
      game.hunts.requestCyclopedia('slot-1');
      get.mockRestore();
    },
  ],
  ['claimDailyReward', 'claim-daily-reward', (game) => game.dailyReward.claim('slot-1', 1)],
  [
    'editActionBar',
    'set-action-slot',
    (game) => game.actionBar.edit('slot-1', { slot: 0, actionId: 'test-heal', change: null }),
  ],
  [
    'clickActionSet',
    'select-action-bar-preset',
    (game) => game.actionBar.clickSet('slot-1', { kind: 'switch', index: 0, name: 'Default' }),
  ],
  [
    'clickBattle',
    'battle-settings',
    (game) => game.battle.click('slot-1', { kind: 'stance', stance: 'defensive' }),
  ],
  [
    'saveActionBarOrder',
    'import-action-bar',
    (game) =>
      game.actionBar.saveOrder('slot-1', {
        setName: 'Bosses',
        actionIds: ['test-heal', null],
        order: [null, 0],
      }),
  ],
  ['actOnSocial', 'party-leave', (game) => game.social.act('slot-1', { type: 'party-leave' })],
  [
    'actOnGuild',
    'guild-chat-history-request',
    (game) => game.guild.act('slot-1', { type: 'read-chat' }),
  ],
  ['openBosstiary', 'bosstiary-request', (game) => game.bestiary.openBosstiary('slot-1')],
  ['openDailyBosses', 'daily-boss-open', (game) => game.bosses.openList('slot-1')],
  ['createBossRoom', 'daily-boss-create', (game) => game.bosses.createRoom('slot-1', 'jaul', true)],
  ['joinBossRoom', 'daily-boss-join', (game) => game.bosses.joinRoom('slot-1', 'jaul', 'room')],
  ['leaveBossRoom', 'daily-boss-leave', (game) => game.bosses.leaveRoom('slot-1')],
  [
    'askBossRoom',
    'daily-boss-ready',
    (game) => game.bosses.askRoom('slot-1', { type: 'ready', isReady: true }),
  ],
  [
    'answerBossNotice, join',
    'daily-boss-join',
    (game) => game.bosses.answerNotice('slot-1', 'join-invite'),
  ],
  [
    'answerBossNotice, dismissed',
    null,
    (game) => game.bosses.answerNotice('slot-1', 'decline-invite'),
  ],
  [
    'setBossDefault',
    'bosstiary-pattern',
    (game) => game.bestiary.setBossDefault('slot-1', 'jaul', 1),
  ],
  ['unlockBestiaryStage', 'bestiary-unlock', (game) => game.bestiary.unlockStage('slot-1', 'rat')],
  ['pickPrey', 'prey-pick', (game) => game.prey.pick('slot-1', 0, 0)],
  ['rerollPreyList', 'prey-list-reroll', (game) => game.prey.rerollList('slot-1', 0)],
  [
    'clickItem',
    'set-sell-lock',
    (game) =>
      game.items.click(
        'slot-1',
        { place: { container: 'backpack', index: 0 }, uid: 5 },
        { type: 'lock-sell', isLocked: true },
      ),
  ],
  ['leaveTraining', 'leave-training', (game) => game.items.leaveTraining('slot-1')],
  ['openDepot', 'depot-open', (game) => game.depot.open('slot-1')],
  ['closeDepot', 'depot-close', (game) => game.depot.close('slot-1')],
  ['sortDepot', 'sort-depot', (game) => game.depot.sort('slot-1', [])],
  [
    'clickAccountChest',
    'account-chest',
    (game) => game.depot.clickAccountChest('slot-1', { type: 'open' }),
  ],
  [
    'clickLoot',
    'quick-sell-configure',
    (game) => game.loot.click('slot-1', { type: 'mark', itemId: 1, destination: null }),
  ],
  ['dispatchLoot', 'shop-quick-sell', (game) => game.loot.dispatch('slot-1')],
  ['skipHuntSell', 'hunt-sell-skip', (game) => game.loot.skipHuntSell('slot-1')],
  [
    'setSellRules',
    'set-hunt-sell-rules',
    (game) => game.loot.setSellRules('slot-1', { onCapacityFull: true, everyHalfHour: false }),
  ],
  [
    'setHuntFavorite',
    'set-hunt-favorites',
    (game) => game.hunts.setFavorite('slot-1', 'rat-hunt', true),
  ],
  ['actOnHunt', 'start-hunt', (game) => game.hunts.act('slot-1', 'rat-hunt', 0, 'start')],
  [
    'answerHuntEntry, accepted',
    'party-respond',
    (game) => game.hunts.answerEntry('slot-1', 'accept-party'),
  ],
  [
    'answerHuntEntry, dismissed',
    null,
    (game) => game.hunts.answerEntry('slot-1', 'dismiss-refusal'),
  ],
  ['openTwitch', 'twitch-open', (game) => game.twitch.open('slot-1')],
  ['setTwitchBroadcast', 'twitch-broadcast', (game) => game.twitch.setBroadcast('slot-1', true)],
];

/** Changes nothing a click reads: only has the views look at the state. */
const NUDGE: GameMessage = { type: 'training-update', active: true };

let connections: OwnConnections;
let services: AreaServices;
/** What the window was told, but for the connection's status. */
let told: Array<[view: string, value: unknown]>;
/** What threw, by view. */
let problems: string[];
let events: OwnConnectionEvents;
let views: ViewListeners;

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
  views = {
    dailyReward: record('dailyReward'),
    huntCatalog: record('hunts'),
    huntFavorites: record('huntFavorites'),
    prey: record('prey'),
    actionBar: record('actionBar'),
    cooldowns: record('cooldowns'),
    social: record('social'),
    guild: record('guild'),
    sheet: record('sheet'),
    huntEntry: record('huntEntry'),
  };
  events = {
    onStatus: () => {},
    onCharacter: record('character'),
    onHuntReturn: () => {},
    onDailyRewardOffered: () => {},
    onView: onViews(views),
    onTwitchWanted: () => {},
    onMapTerrain: record('mapTerrain'),
    onMapCreatures: record('mapCreatures'),
    lootEvents: () => ({
      onSetup: (setup) => told.push(['lootSetup', setup]),
      onHunts: (hunts) => told.push(['lootHunts', hunts]),
    }),
  };
  connections = new OwnConnections(
    () => [{ slotId: 'slot-1', site: createSite(['Sekional']) }],
    events,
  );
  // No slot has a game page to click in: a loot click there does nothing.
  services = createAreaServices(
    connections,
    { clickLoot: () => false, setHuntFavorite: () => false },
    { viewOf: () => ({ setup: null, hunts: null }) },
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

    await click(services);

    expect(messagesOf(socket)).toEqual(sends ? [sends] : []);
    expect(problems).toEqual([]);
  });

  it('sends and tells nothing once the connection closed', async () => {
    const socket = await enterWithEverything();
    socket.closeWith(4000);
    told.length = 0;

    await click(services);
    vi.advanceTimersByTime(500);

    expect(messagesOf(socket)).toEqual([]);
    expect(told).toEqual([]);
  });

  it('sends and tells nothing of a connection replaced by a newer one', async () => {
    const first = await enterWithEverything();
    await connections.connect('slot-1', 'Sekional');
    told.length = 0;

    await click(services);
    vi.advanceTimersByTime(500);

    expect(messagesOf(first)).toEqual([]);
    expect(FakeSocket.last && messagesOf(FakeSocket.last)).toEqual([]);
    expect(told).toEqual([]);
  });

  it('tells nothing once handed back to the page', async () => {
    const socket = await enterWithEverything();
    connections.handBack('slot-1');
    told.length = 0;

    await click(services);
    vi.advanceTimersByTime(500);

    // The one exception: the Cyclopedia is also asked for while handed back.
    const isAllowed = sends === 'cyclopedia-request';
    expect(messagesOf(socket)).toEqual(isAllowed ? [sends] : []);
    expect(told).toEqual([]);
  });
});

it('sends no order clicked on a connection replaced while the actions were read', async () => {
  const first = await enterWithEverything();
  const saving = services.actionBar.saveOrder('slot-1', {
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
    connections.viewOf('slot-1', 'dailyReward'),
    connections.viewOf('slot-1', 'prey'),
    connections.viewOf('slot-1', 'actionBar'),
    connections.viewOf('slot-1', 'social'),
    connections.viewOf('slot-1', 'guild'),
    connections.viewOf('slot-1', 'sheet'),
    connections.viewOf('slot-1', 'huntEntry'),
    connections.viewOf('slot-1', 'huntFavorites'),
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
    views.prey = () => {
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
