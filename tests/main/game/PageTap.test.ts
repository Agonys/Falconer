import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import { isGameSocketUrl, PageTap } from '@main/game/PageTap';
import { Logger } from '@main/logging/Logger';
import { createServerFrame, TEST_TABLES } from '@tests/core/protocol/createServerFrame';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  for (const level of ['info', 'warn', 'error'] as const) vi.spyOn(Logger, level);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const GAME_SOCKET = 'wss://w1.huntera.com.br/ws/7173/';

/** Lets the protocol reading settle. */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve));
}

function toPayload(frame: Uint8Array): string {
  return Buffer.from(frame).toString('base64');
}

function createTap(readProtocol = vi.fn(async () => TEST_TABLES)) {
  let emit: (method: string, params: Record<string, unknown>) => void = () => undefined;
  const received: GameMessage[] = [];
  const onExit = vi.fn();
  const tap = new PageTap({
    name: 'game view slot-1',
    page: { listen: (onEvent) => (emit = onEvent) },
    readProtocol,
    onEntry: (source) => source.onMessage((message) => received.push(message)),
    onExit,
  });
  const open = (requestId = 'socket-1', url = GAME_SOCKET) =>
    emit('Network.webSocketCreated', { requestId, url });
  const receive = (frame: Uint8Array, requestId = 'socket-1') =>
    emit('Network.webSocketFrameReceived', {
      requestId,
      response: { opcode: 2, payloadData: toPayload(frame) },
    });
  const sent = (frame: Uint8Array) =>
    emit('Network.webSocketFrameSent', {
      requestId: 'socket-1',
      response: { opcode: 2, payloadData: toPayload(frame) },
    });
  const close = () => emit('Network.webSocketClosed', { requestId: 'socket-1' });

  return { tap, open, receive, sent, close, received, onExit, readProtocol };
}

describe('PageTap', () => {
  it('keeps the first frames until the protocol is read, then decodes them in order', async () => {
    let finishReading: (tables: typeof TEST_TABLES) => void = () => undefined;
    const reading = new Promise<typeof TEST_TABLES>((resolve) => (finishReading = resolve));
    const { open, receive, received } = createTap(vi.fn(() => reading));
    open();
    receive(createServerFrame('welcome', { playerId: 5 }));
    receive(createServerFrame('players-online', { count: 3 }));
    finishReading(TEST_TABLES);
    await settle();
    receive(createServerFrame('pong', { t: 1 }));

    expect(received.map(({ type }) => type)).toEqual(['welcome', 'players-online', 'pong']);
  });

  it('goes on past a listener that throws, to the next message', async () => {
    const seen: string[] = [];
    let emit: (method: string, params: Record<string, unknown>) => void = () => undefined;
    new PageTap({
      name: 'game view slot-1',
      page: { listen: (onEvent) => (emit = onEvent) },
      readProtocol: async () => TEST_TABLES,
      onEntry: (source) =>
        source.onMessage(({ type }) => {
          seen.push(type);
          throw new Error('broken');
        }),
      onExit: vi.fn(),
    });
    emit('Network.webSocketCreated', { requestId: 'socket-1', url: GAME_SOCKET });
    await settle();

    for (const type of ['welcome', 'players-online']) {
      emit('Network.webSocketFrameReceived', {
        requestId: 'socket-1',
        response: { opcode: 2, payloadData: toPayload(createServerFrame(type, { playerId: 5 })) },
      });
    }

    expect(seen).toEqual(['welcome', 'players-online']);
  });

  it("ignores the page's other sockets", async () => {
    const { open, receive, received, readProtocol } = createTap();
    open('socket-2', 'wss://example.com/live');
    receive(createServerFrame('welcome', { playerId: 5 }), 'socket-2');
    await settle();

    expect(readProtocol).not.toHaveBeenCalled();
    expect(received).toEqual([]);
  });

  it('leaves the game when the socket closes, and hears nothing after', async () => {
    const { open, receive, close, received, onExit } = createTap();
    open();
    await settle();
    close();
    receive(createServerFrame('welcome', { playerId: 5 }));

    expect(onExit).toHaveBeenCalledOnce();
    expect(received).toEqual([]);
  });

  it('warns when the page authenticates with another client version than the extractor read', async () => {
    const { open, sent } = createTap();
    open();
    await settle();
    sent(
      new FrameCodec(TEST_TABLES).encodeMessage({
        type: 'authenticate',
        clientVersion: '9.9.9',
        ticket: 'x',
      }),
    );

    expect(Logger.warn).toHaveBeenCalledWith(expect.stringContaining('the page sent client 9.9.9'));
  });

  it('stays blind, without throwing, when the protocol cannot be read', async () => {
    const { open, receive, received } = createTap(
      vi.fn(async () => Promise.reject(new Error('HTTP 503'))),
    );
    open();
    receive(createServerFrame('welcome', { playerId: 5 }));
    await settle();

    expect(received).toEqual([]);
    expect(Logger.error).toHaveBeenCalledOnce();
  });
});

describe('isGameSocketUrl', () => {
  it("knows the game's socket from others", () => {
    expect(isGameSocketUrl(GAME_SOCKET)).toBe(true);
    expect(isGameSocketUrl('wss://huntera.com.br.evil.com/ws/1')).toBe(false);
    expect(isGameSocketUrl('not a url')).toBe(false);
  });
});
