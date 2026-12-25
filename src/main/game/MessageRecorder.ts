import { createWriteStream, mkdirSync, type WriteStream } from 'node:fs';
import { join } from 'node:path';
import { finished } from 'node:stream';
import type { GameMessage } from '@core/protocol/messageTypes';
import { Logger } from '@main/logging/Logger';
import { redactSecrets } from './redactSecrets';

export type MessageDirection = 'sent' | 'received';

/** One line of a recording: who, when, which way, and the message as decoded. */
export interface RecordedMessage {
  /** Milliseconds since the epoch. */
  t: number;
  view: string;
  dir: MessageDirection;
  message: GameMessage;
}

export const RECORDINGS_FOLDER_NAME = 'messages';
/**
 * Past this many of one type in one recording, only 1 in `THINNING` is kept: creature moves and
 * vitals come many times a second, and the catalog needs their shape, not all of them.
 */
const KEEP_ALL_UP_TO = 300;
const THINNING = 25;
/** After a view's `authenticate`, everything is kept: the login burst is what our socket must follow. */
const LOGIN_KEEP_ALL_MS = 30_000;

/**
 * Settings → Dev mode → Record game messages: every message of every game view, both ways, as
 * the page tap decodes them, one JSON line each in logs/messages/messages-<time>.jsonl. A new
 * file each time it's turned on. Secrets (tickets, tokens…) are replaced by their length. Read
 * only: it records what the page sends and gets, nothing more. `pnpm message-catalog` turns the
 * recordings into docs/protocol/messages.md.
 */
export class MessageRecorder {
  private static folder = '';
  private static isOn = false;
  private static output: WriteStream | null = null;
  private static counts = new Map<string, number>();
  /** When each view last sent `authenticate`. */
  private static loginsAt = new Map<string, number>();

  static setFolder(logsFolder: string): void {
    MessageRecorder.folder = join(logsFolder, RECORDINGS_FOLDER_NAME);
  }

  static get recordingsFolder(): string {
    return MessageRecorder.folder;
  }

  static turn(isOn: boolean): void {
    if (isOn === MessageRecorder.isOn) return;

    MessageRecorder.isOn = isOn;
    if (!isOn) MessageRecorder.stop();
    else Logger.info('recording game messages (Dev mode)', MessageRecorder.folder);
  }

  /** Stops recording; done once the file has all that was recorded: the app is closing. */
  static close(): Promise<void> {
    const { output } = MessageRecorder;
    MessageRecorder.turn(false);
    if (!output) return Promise.resolve();

    return new Promise((resolve) => finished(output, () => resolve()));
  }

  static record(view: string, dir: MessageDirection, message: GameMessage): void {
    if (!MessageRecorder.isOn || !MessageRecorder.folder) return;

    const now = Date.now();
    if (dir === 'sent' && message.type === 'authenticate') MessageRecorder.loginsAt.set(view, now);
    const isLogin = now - (MessageRecorder.loginsAt.get(view) ?? 0) < LOGIN_KEEP_ALL_MS;

    const key = `${dir} ${message.type}`;
    const count = (MessageRecorder.counts.get(key) ?? 0) + 1;
    MessageRecorder.counts.set(key, count);
    if (!isLogin && count > KEEP_ALL_UP_TO && count % THINNING !== 0) return;

    const line: RecordedMessage = {
      t: now,
      view,
      dir,
      message: redactSecrets(message) as GameMessage,
    };
    MessageRecorder.open()?.write(`${JSON.stringify(line)}\n`);
  }

  private static open(): WriteStream | null {
    if (MessageRecorder.output) return MessageRecorder.output;

    try {
      mkdirSync(MessageRecorder.folder, { recursive: true });
      const time = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const file = join(MessageRecorder.folder, `messages-${time}.jsonl`);
      const output = createWriteStream(file, { flags: 'a' });
      output.on('error', (error) => {
        Logger.error('game messages: the recording could not be written, stopped', error);
        MessageRecorder.stop();
      });
      MessageRecorder.output = output;
      Logger.info('game messages: recording to', file);

      return output;
    } catch (error) {
      Logger.error('game messages: the recording could not be opened', error);
      MessageRecorder.isOn = false;
      return null;
    }
  }

  private static stop(): void {
    const recorded = [...MessageRecorder.counts.values()].reduce((sum, count) => sum + count, 0);
    if (MessageRecorder.output) {
      Logger.info(
        `game messages: recording stopped, ${recorded} seen in ${MessageRecorder.counts.size} types`,
      );
    }
    MessageRecorder.output?.end();
    MessageRecorder.output = null;
    MessageRecorder.counts = new Map();
    MessageRecorder.loginsAt = new Map();
  }
}
