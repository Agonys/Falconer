import type { GameSocket } from '@core/connection/OwnSocket';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SiteAccess, SiteResponse } from '@main/game/createSiteAccess';
import type { ConnectionViewsEvents } from '@main/game/own/ConnectionViews';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import { createServerFrame, TEST_TABLES } from '@tests/core/protocol/createServerFrame';
import { vi } from 'vitest';

/** The game as `OwnConnections`' tests stand it in: the slot's page, and our socket to it. */

const codec = new FrameCodec(TEST_TABLES);
export const TICKET = 'T'.repeat(43);
/** The socket's address carries a query, as a login might: the log must not show it. */
export const WEBSOCKET_URL = `wss://w1.example/ws/1/?ticket=${TICKET}`;

export class FakeSocket implements GameSocket {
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
