import { type GameSocket, OwnSocket, type OwnSocketOptions } from '@core/connection/OwnSocket';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createServerFrame, TEST_TABLES } from '@tests/core/protocol/createServerFrame';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const codec = new FrameCodec(TEST_TABLES);

class FakeSocket implements GameSocket {
  binaryType = 'blob';
  readyState = 0;
  sent: GameMessage[] = [];
  closedWith: number | null = null;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code: number; reason: string }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(readonly url: string) {}

  send(data: Uint8Array): void {
    this.sent.push(...codec.decodeClientFrame(data));
  }

  close(code?: number): void {
    this.closedWith = code ?? null;
    this.readyState = 3;
    this.onclose?.({ code: code ?? 1005, reason: '' });
  }

  open(): void {
    this.readyState = 1;
    this.onopen?.();
  }

  receive(type: string, fields: Record<string, unknown>): void {
    this.onmessage?.({ data: createServerFrame(type, fields).buffer });
  }

  closeFromServer(code: number): void {
    this.readyState = 3;
    this.onclose?.({ code, reason: 'bye' });
  }
}

describe('OwnSocket', () => {
  let socket: FakeSocket;
  let clock: number;
  const events: unknown[] = [];

  function connect(overrides: Partial<OwnSocketOptions> = {}): OwnSocket {
    return new OwnSocket({
      ticket: 'T'.repeat(43),
      url: 'wss://w1.example/ws/7173/',
      tables: TEST_TABLES,
      createSocket: (url) => {
        socket = new FakeSocket(url);
        return socket;
      },
      now: () => clock,
      onStatus: (status) => events.push(status),
      onLatency: (latency) => events.push({ latency }),
      onClose: (close) => events.push(close),
      ...overrides,
    });
  }

  beforeEach(() => {
    vi.useFakeTimers();
    clock = 1000;
    events.length = 0;
  });

  afterEach(() => vi.useRealTimers());

  it('authenticates with the ticket and the live client version once open', () => {
    connect();
    expect(socket.binaryType).toBe('arraybuffer');
    expect(socket.sent).toEqual([]);

    socket.open();

    expect(socket.sent).toEqual([
      { type: 'authenticate', clientVersion: '0.0.0+test', ticket: 'T'.repeat(43) },
    ]);
    expect(events).toEqual(['connecting', 'authenticating']);
  });

  it('pings every 5 s with the time since it started, and turns pongs into latency', () => {
    connect();
    socket.open();
    clock += 5000;
    vi.advanceTimersByTime(5000);
    clock += 5000;
    vi.advanceTimersByTime(5000);

    expect(socket.sent.slice(1)).toEqual([
      { type: 'ping', t: 5000 },
      { type: 'ping', t: 10000 },
    ]);

    clock += 180;
    socket.receive('pong', { t: 10000 });

    expect(events).toContainEqual({ latency: 180 });
  });

  it('is in the game once welcomed, and hands every other message on', () => {
    const own = connect();
    const received: GameMessage[] = [];
    own.onMessage((message) => received.push(message));
    socket.open();
    socket.receive('players-online', { count: 16786 });
    socket.receive('welcome', { playerId: 7 });
    socket.receive('pong', { t: 0 });

    expect(own.status).toBe('in-game');
    expect(received).toEqual([
      { type: 'players-online', count: 16786 },
      { type: 'welcome', playerId: 7 },
    ]);
  });

  it('tells a takeover apart, and stops pinging once closed', () => {
    connect();
    socket.open();
    socket.closeFromServer(4001);
    vi.advanceTimersByTime(20_000);

    expect(socket.sent.map(({ type }) => type)).toEqual(['authenticate']);
    expect(events.at(-1)).toEqual({
      code: 4001,
      reason: 'bye',
      isTakenOver: true,
      isOurs: false,
      isSilent: false,
    });
  });

  it('closes itself after 3 unanswered pings, without waiting for the close handshake', () => {
    const own = connect();
    socket.open();
    const close = vi.spyOn(socket, 'close').mockImplementation(() => undefined);
    vi.advanceTimersByTime(15_000);
    expect(own.status).toBe('authenticating');

    vi.advanceTimersByTime(30_000);

    expect(close).toHaveBeenCalledTimes(1);
    expect(socket.sent.map(({ type }) => type)).toEqual(['authenticate', 'ping', 'ping', 'ping']);
    expect(events.at(-1)).toEqual({
      code: 1006,
      reason: 'no pong',
      isTakenOver: false,
      isOurs: false,
      isSilent: true,
    });
    expect(events.filter((event) => event === 'closed')).toHaveLength(1);
  });

  it('stays open while the server answers', () => {
    const own = connect();
    socket.open();
    for (let pings = 0; pings < 10; pings += 1) {
      vi.advanceTimersByTime(5000);
      socket.receive('pong', { t: 0 });
    }

    expect(own.status).toBe('authenticating');
  });

  it('goes on past a listener that throws, to the others and to the next message', () => {
    const own = connect();
    const received: string[] = [];
    own.onMessage(() => {
      throw new Error('broken');
    });
    own.onMessage(({ type }) => received.push(type));
    socket.open();

    socket.receive('welcome', { playerId: 5 });
    socket.receive('players-online', { count: 3 });

    expect(received).toEqual(['welcome', 'players-online']);
    expect(own.status).toBe('in-game');
  });

  it('closes normally when we close it, without a logout', () => {
    const own = connect();
    socket.open();
    own.close();

    expect(socket.closedWith).toBe(1000);
    expect(socket.sent.map(({ type }) => type)).toEqual(['authenticate']);
    expect(events.at(-1)).toMatchObject({ isOurs: true, isTakenOver: false });
    expect(own.send({ type: 'walk', direction: 'north' })).toBe(false);
  });
});
