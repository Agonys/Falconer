import { messageProblems } from '@core/messages/MessageProblems';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { ProtocolTables } from '@core/protocol/ProtocolTables';
import type { MessageSource } from '@core/session/GameSession';
import { Logger } from '@main/logging/Logger';

/** A game page's network events, as the DevTools protocol reports them. */
export interface DevToolsPage {
  listen(onEvent: (method: string, params: Record<string, unknown>) => void): void;
}

export interface PageTapOptions {
  name: string;
  page: DevToolsPage;
  /** The live game's tables, read fresh for every entry (docs/protocol-at-runtime.md). */
  readProtocol(): Promise<ProtocolTables>;
  /** The page's game socket opened: one entry into the game, until `onExit`. */
  onEntry(source: MessageSource): void;
  onExit(): void;
  /** Every decoded message, both ways (Dev mode's recorder). */
  onDecoded?(isSent: boolean, message: GameMessage): void;
}

/** Frames kept while the tables are being read; a game entry sends a few hundred. */
const MAX_PENDING_FRAMES = 5_000;
const BINARY_OPCODE = 2;

/** The game's own socket, `wss://w1.huntera.com.br/ws/7173/`, not any other the page opens. */
export function isGameSocketUrl(url: string): boolean {
  try {
    const { protocol, hostname, pathname } = new URL(url);

    return (
      protocol === 'wss:' && hostname.endsWith('.huntera.com.br') && pathname.startsWith('/ws/')
    );
  } catch {
    // Not a URL: not the game's socket.
    return false;
  }
}

interface Frame {
  isSent: boolean;
  payload: string;
}

/** One entry: the game socket from opening to closing, decoded once the tables are known. */
class Entry implements MessageSource {
  private codec: FrameCodec | null = null;
  private clientVersion = '';
  private pending: Frame[] | null = [];
  private readonly listeners = new Set<(message: GameMessage) => void>();
  private hasEnded = false;

  constructor(
    readonly requestId: string,
    private readonly options: PageTapOptions,
  ) {}

  onMessage(listener: (message: GameMessage) => void): () => void {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  }

  async start(): Promise<void> {
    const { name } = this.options;
    const startedAt = Date.now();
    try {
      const tables = await this.options.readProtocol();
      if (this.hasEnded) return;

      this.codec = new FrameCodec(tables);
      this.clientVersion = tables.clientVersion;
      Logger.info(
        `${name}: protocol read in ${Date.now() - startedAt} ms, client ${tables.clientVersion}`,
      );
    } catch (error) {
      Logger.error(`${name}: the game's protocol could not be read, the tap stays blind`, error);
      this.pending = null;
      return;
    }

    const pending = this.pending ?? [];
    this.pending = null;
    for (const frame of pending) this.decode(frame);
  }

  receive(frame: Frame): void {
    if (this.codec) {
      this.decode(frame);
      return;
    }

    if (!this.pending) return;

    if (this.pending.length < MAX_PENDING_FRAMES) this.pending.push(frame);
    else if (this.pending.length === MAX_PENDING_FRAMES) {
      Logger.warn(`${this.options.name}: too many frames before the protocol was read, dropping`);
      this.pending.push(frame);
    }
  }

  end(): void {
    this.hasEnded = true;
    this.pending = null;
    this.listeners.clear();
  }

  private decode({ isSent, payload }: Frame): void {
    const codec = this.codec as FrameCodec;
    const bytes = Buffer.from(payload, 'base64');
    if (isSent) {
      const sent = codec.decodeClientFrame(bytes);
      this.checkClientVersion(sent);
      for (const message of sent) this.report(true, message);
      return;
    }

    const messages = codec.decodeFrame(bytes);
    for (const message of messages) this.report(false, message);
    // Prototype: a frame that decodes to nothing could be a message we can't read yet.
    if (messages.length === 0) {
      Logger.debug(`${this.options.name}: a frame of ${bytes.length} bytes decoded to no message`);
    }
    for (const message of messages) {
      for (const listener of this.listeners) {
        messageProblems.guard(message.type, () => listener(message));
      }
    }
  }

  private report(isSent: boolean, message: GameMessage): void {
    messageProblems.guard(message.type, () => this.options.onDecoded?.(isSent, message));
  }

  /** The page's own `authenticate` shows the version it was built with: the extractor's check. */
  private checkClientVersion(messages: GameMessage[]): void {
    const authenticate = messages.find(({ type }) => type === 'authenticate');
    const version = authenticate?.clientVersion;
    if (authenticate && version !== this.clientVersion) {
      Logger.warn(
        `${this.options.name}: the page sent client ${String(version)}, the extractor read ${this.clientVersion}`,
      );
    }
  }
}

/**
 * Regular mode's message source: listens to the game page's own socket through the DevTools
 * protocol and decodes its frames (docs/architecture.md, PageTapSource). The page isn't changed
 * and sends nothing through us.
 */
export class PageTap {
  private entry: Entry | null = null;

  constructor(private readonly options: PageTapOptions) {
    options.page.listen((method, params) => this.handle(method, params));
  }

  /** The page left (a reload, another address): its socket went with it. */
  leave(why: string): void {
    if (this.entry) this.exit(why);
  }

  private handle(method: string, params: Record<string, unknown>): void {
    const requestId = params.requestId;
    if (typeof requestId !== 'string') return;

    if (method === 'Network.webSocketCreated' && typeof params.url === 'string') {
      if (isGameSocketUrl(params.url)) this.enter(requestId);
      return;
    }

    if (requestId !== this.entry?.requestId) return;

    if (method === 'Network.webSocketClosed') this.exit('the socket closed');
    else if (method === 'Network.webSocketFrameReceived') this.receive(params, false);
    else if (method === 'Network.webSocketFrameSent') this.receive(params, true);
  }

  private enter(requestId: string): void {
    if (this.entry) this.exit('a new game socket opened');

    const entry = new Entry(requestId, this.options);
    this.entry = entry;
    Logger.info(`${this.options.name}: game socket opened`);
    this.options.onEntry(entry);
    void entry.start();
  }

  private exit(why: string): void {
    this.entry?.end();
    this.entry = null;
    Logger.info(`${this.options.name}: left the game (${why})`);
    this.options.onExit();
  }

  private receive(params: Record<string, unknown>, isSent: boolean): void {
    const response = params.response as { opcode?: unknown; payloadData?: unknown } | undefined;
    if (response?.opcode !== BINARY_OPCODE || typeof response.payloadData !== 'string') return;

    this.entry?.receive({ isSent, payload: response.payloadData });
  }
}
