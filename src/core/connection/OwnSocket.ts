import { messageProblems } from '@core/messages/MessageProblems';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { ProtocolTables } from '@core/protocol/ProtocolTables';
import type { MessageSource } from '@core/session/GameSession';
import type { UnaskedMessage } from './UnaskedMessage';

/** As the game's page: one `ping` every 5 s from the socket's opening, answered by `pong`. */
export const PING_INTERVAL_MS = 5_000;
/** With this many pings unanswered, the next one's turn closes the socket: the network is dead. */
export const MAX_UNANSWERED_PINGS = 3;
/** Another connection took the character: the page, another app, or our own next one. */
export const TAKEN_OVER_CLOSE_CODES: readonly number[] = [4000, 4001, 4002];
const SOCKET_OPEN = 1;
const NORMAL_CLOSE = 1000;
const NO_CLOSE_FRAME = 1006;

/** The part of a WebSocket (the browser's or Node's) this uses. */
export interface GameSocket {
  binaryType: string;
  readonly readyState: number;
  send(data: Uint8Array): void;
  close(code?: number, reason?: string): void;
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: { code: number; reason: string }) => void) | null;
  onerror: (() => void) | null;
}

/**
 * - connecting: the socket is opening.
 * - authenticating: `authenticate` sent, no `welcome` yet.
 * - in-game: the server said `welcome`.
 * - closed: by us, the server, or a takeover (`OwnSocketClose`).
 */
export type OwnSocketStatus = 'connecting' | 'authenticating' | 'in-game' | 'closed';

export interface OwnSocketClose {
  code: number;
  reason: string;
  isTakenOver: boolean;
  /** We closed it (`close()`), not the server. */
  isOurs: boolean;
  /** Nothing came back to our pings (`MAX_UNANSWERED_PINGS`): the network, not the server. */
  isSilent: boolean;
}

export interface OwnSocketOptions {
  ticket: string;
  url: string;
  tables: ProtocolTables;
  createSocket(url: string): GameSocket;
  /** Milliseconds, as `performance.now()`. */
  now?(): number;
  onStatus?(status: OwnSocketStatus): void;
  /** Round trip of each ping, in milliseconds. */
  onLatency?(latencyMs: number): void;
  onClose?(close: OwnSocketClose): void;
  /** Every message both ways, decoded: for the recorder. */
  onDecoded?(isSent: boolean, message: GameMessage): void;
}

/**
 * Minimal mode's message source (docs/architecture.md, OwnSocketSource): the game socket of our
 * own, opened with a ticket. It sends only what the protocol needs to stay in the game, as the
 * game's page does: `authenticate` once open, then `ping` every 5 s. Nothing else is sent unless
 * the player asks for it (`send`). Pongs become latency; every other message goes to listeners.
 * A socket that stops answering is closed; it never connects again by itself (`own/OwnConnections`
 * opens a new one only after `transfer-begin`).
 */
export class OwnSocket implements MessageSource {
  private readonly codec: FrameCodec;
  private readonly socket: GameSocket;
  private readonly listeners = new Set<(message: GameMessage) => void>();
  private readonly now: () => number;
  /** `ping`'s `t` counts from here, as the page's counts from its own loading. */
  private readonly startedAt: number;
  private pingTimer: ReturnType<typeof setInterval> | undefined;
  private isClosedByUs = false;
  private isSilent = false;
  /** Pings sent since the last frame from the server. */
  private unansweredPings = 0;
  private currentStatus: OwnSocketStatus = 'connecting';

  private readonly options: OwnSocketOptions;

  constructor(options: OwnSocketOptions) {
    this.options = options;
    this.codec = new FrameCodec(options.tables);
    this.now = options.now ?? (() => performance.now());
    this.startedAt = this.now();
    const socket = options.createSocket(options.url);
    socket.binaryType = 'arraybuffer';
    socket.onopen = () => this.handleOpen();
    socket.onmessage = ({ data }) => this.handleData(data);
    socket.onclose = ({ code, reason }) => this.handleClose(code, reason);
    // A failed socket also closes: the close says what happened.
    socket.onerror = () => undefined;
    this.socket = socket;
    options.onStatus?.('connecting');
  }

  get status(): OwnSocketStatus {
    return this.currentStatus;
  }

  onMessage(listener: (message: GameMessage) => void): () => void {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  }

  /** A message the player asked for. False when the socket isn't open. */
  send(message: GameMessage): boolean {
    return this.transmit(message);
  }

  /** One of the few the player didn't click for. False when the socket isn't open. */
  sendUnasked(message: UnaskedMessage): boolean {
    return this.transmit(message);
  }

  private transmit(message: GameMessage): boolean {
    if (this.socket.readyState !== SOCKET_OPEN) return false;

    this.socket.send(this.codec.encodeMessage(message));
    this.options.onDecoded?.(true, message);

    return true;
  }

  /** Closes the socket. Not a logout: the character stays in the world. */
  close(): void {
    if (this.currentStatus === 'closed') return;

    this.isClosedByUs = true;
    this.stopPing();
    this.socket.close(NORMAL_CLOSE);
  }

  private handleOpen(): void {
    const { clientVersion } = this.options.tables;
    this.sendUnasked({ type: 'authenticate', clientVersion, ticket: this.options.ticket });
    this.setStatus('authenticating');
    this.pingTimer = setInterval(() => this.ping(), PING_INTERVAL_MS);
  }

  private ping(): void {
    if (this.unansweredPings >= MAX_UNANSWERED_PINGS) {
      this.dropSilentSocket();
      return;
    }

    if (this.sendUnasked({ type: 'ping', t: this.now() - this.startedAt }))
      this.unansweredPings += 1;
  }

  /**
   * A dead network can't complete the close handshake, so `onclose` may not come for minutes:
   * the socket is let go of and reported closed at once.
   */
  private dropSilentSocket(): void {
    this.isSilent = true;
    this.socket.onopen = null;
    this.socket.onmessage = null;
    this.socket.onclose = null;
    this.socket.close(NORMAL_CLOSE);
    this.handleClose(NO_CLOSE_FRAME, 'no pong');
  }

  private handleData(data: unknown): void {
    if (!(data instanceof ArrayBuffer) && !(data instanceof Uint8Array)) return;

    this.unansweredPings = 0;
    for (const message of this.codec.decodeFrame(data)) this.deliver(message);
  }

  /** What one of them throws stays with it: the rest of the frame is still read. */
  private deliver(message: GameMessage): void {
    const { type } = message;
    messageProblems.guard(type, () => this.options.onDecoded?.(false, message));
    if (type === 'pong') {
      if (typeof message.t !== 'number') return;

      const latencyMs = Math.round(this.now() - this.startedAt - message.t);
      messageProblems.guard(type, () => this.options.onLatency?.(latencyMs));
      return;
    }

    if (type === 'welcome') messageProblems.guard(type, () => this.setStatus('in-game'));
    for (const listener of this.listeners) messageProblems.guard(type, () => listener(message));
  }

  private handleClose(code: number, reason: string): void {
    this.stopPing();
    this.setStatus('closed');
    this.listeners.clear();
    this.options.onClose?.({
      code,
      reason,
      isTakenOver: TAKEN_OVER_CLOSE_CODES.includes(code),
      isOurs: this.isClosedByUs,
      isSilent: this.isSilent,
    });
  }

  private stopPing(): void {
    clearInterval(this.pingTimer);
    this.pingTimer = undefined;
  }

  private setStatus(status: OwnSocketStatus): void {
    if (status === this.currentStatus) return;

    this.currentStatus = status;
    this.options.onStatus?.(status);
  }
}
