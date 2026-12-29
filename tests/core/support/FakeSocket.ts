import type { GameSocket } from '@core/connection/OwnSocket';
import { FrameCodec } from '@core/protocol/FrameCodec';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createServerFrame, TEST_TABLES } from '@tests/core/protocol/createServerFrame';

const codec = new FrameCodec(TEST_TABLES);

/** A game server's socket: what we send is read back in `sent`, and the test plays the server. */
export class FakeSocket implements GameSocket {
  /** The one opened last; a test that reads it sets it to null first. */
  static last: FakeSocket | null = null;
  sent: GameMessage[] = [];
  /** The code we closed it with; null: we didn't, or gave none. */
  closedWith: number | null = null;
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
    this.closedWith = code ?? null;
    this.closeWith(code ?? 1005);
  }

  /** The server closes it. */
  closeWith(code: number, reason = ''): void {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.onclose?.({ code, reason });
  }

  open(): void {
    this.readyState = 1;
    this.onopen?.();
  }

  enterGame(): void {
    this.open();
    this.receive({ type: 'welcome', playerId: 7 });
  }

  receive({ type, ...fields }: GameMessage): void {
    this.onmessage?.({ data: createServerFrame(type, fields).buffer });
  }
}
