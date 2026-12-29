import type { GameMessage } from '@core/protocol/messageTypes';
import { type AreaServices, createAreaServices } from '@main/game/createAreaServices';
import type { SiteAccess, SiteResponse } from '@main/game/createSiteAccess';
import type { ConnectionViewsEvents } from '@main/game/own/ConnectionViews';
import type { OwnConnectionEvents } from '@main/game/own/OwnConnection';
import type { OwnConnections } from '@main/game/own/OwnConnections';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import { FakeSocket } from '@tests/core/support/FakeSocket';
import { vi } from 'vitest';

/** The game as `OwnConnections`' tests stand it in: the slot's page, and what our socket is told. */

export const TICKET = 'T'.repeat(43);
/** The socket's address carries a query, as a login might: the log must not show it. */
export const WEBSOCKET_URL = `wss://w1.example/ws/1/?ticket=${TICKET}`;

/** The prey screen's state, with every slot empty. */
export const PREY_STATE: GameMessage = {
  type: 'prey-state',
  slots: [],
  wildcards: 0,
  wildcardMax: 50,
  rerollPrice: 0,
  bonusRerollCost: 1,
  selectCost: 5,
};

/** Every connection opened from now on gets a `FakeSocket`; `vi.unstubAllGlobals` ends it. */
export function stubSockets(): void {
  FakeSocket.last = null;
  vi.stubGlobal('WebSocket', FakeSocket);
}

/** Connects slot 1's character and has the game let it in. */
export async function enter(connections: OwnConnections): Promise<FakeSocket> {
  await connections.connect('slot-1', 'Sekional');
  const socket = FakeSocket.last;
  if (!socket) throw new Error('no socket');
  socket.enterGame();

  return socket;
}

/** What the connections tell; the events not given are heard by nobody. */
export function createEvents(events: Partial<OwnConnectionEvents>): OwnConnectionEvents {
  return {
    onStatus: () => {},
    onCharacter: () => {},
    onHuntReturn: () => {},
    onDailyRewardOffered: () => {},
    onView: () => {},
    onTwitchWanted: () => {},
    onMapTerrain: () => {},
    onMapCreatures: () => {},
    lootEvents: () => ({ onSetup: () => {}, onHunts: () => {} }),
    ...events,
  };
}

/** The clicks, with no game page in any slot: a loot click there does nothing. */
export function createServices(connections: OwnConnections): AreaServices {
  return createAreaServices(
    connections,
    { clickLoot: () => false, setHuntFavorite: () => false },
    { viewOf: () => ({ setup: null, hunts: null }) },
  );
}

export function answer(body: unknown, status = 200): SiteResponse {
  return { status, body };
}

export function createSite(characters: string[]): SiteAccess {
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

/** What a test listens to, by the view's name. */
export type ViewListeners = {
  [Name in OwnViewName]?: (slotId: string, view: OwnViews[Name] | null) => void;
};

/** `onView` for the listeners; one set or replaced later is heard too. */
export function onViews(listeners: ViewListeners): ConnectionViewsEvents['onView'] {
  return (slotId, name, view) => listeners[name]?.(slotId, view);
}
