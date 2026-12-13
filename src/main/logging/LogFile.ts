import {
  appendFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { formatTimestamp } from './formatTimestamp';
import {
  CRASH_LOG_FILE_PREFIX,
  MAX_CRASH_LOG_FILES,
  MAX_LOG_FILE_BYTES,
  MAX_LOG_MESSAGE_LENGTH,
  RECENT_LOG_FILE_NAME,
} from './logLimits';

const PRIVATE_FILE = { mode: 0o600 };
const PRIVATE_FOLDER = { recursive: true, mode: 0o700 };
const TRIM_NOTE = '… older lines removed\n';

const CONTINUATION_INDENT = '    ';
const CLEAN_END = '[info] [app] session ended';
const CRASHED_END = '[info] [app] session ended after a crash';

export type LogLevel = 'debug' | 'info' | 'warning' | 'error';

// Continuation lines are indented, so a message can't pass for a line of its own.
function createLine(level: LogLevel, source: string, message: string): string {
  const text = message
    .slice(0, MAX_LOG_MESSAGE_LENGTH)
    .replace(/\r\n|\r|\n/g, `\n${CONTINUATION_INDENT}`);

  return `${formatTimestamp(new Date())} [${level}] [${source}] ${text}\n`;
}

function endedCleanly(log: string): boolean {
  const lastLine = log.trimEnd().split('\n').at(-1) ?? '';
  const isContinuation = lastLine.startsWith(CONTINUATION_INDENT);

  return !isContinuation && lastLine.endsWith(CLEAN_END);
}

/**
 * This session's log, `recent.log`. Every line is written at once, so a crash loses nothing.
 * A session that didn't end cleanly is kept as `crash-<time>.log` on the next start.
 */
export class LogFile {
  private readonly file: string;
  private size = 0;
  private isOpen = false;
  private hasCrashed = false;

  constructor(private readonly folder: string) {
    this.file = join(folder, RECENT_LOG_FILE_NAME);
  }

  open(): void {
    this.tryTo(() => {
      mkdirSync(this.folder, PRIVATE_FOLDER);
      this.keepCrashedSession();
      this.removeOldCrashLogs();
      writeFileSync(this.file, '', PRIVATE_FILE);

      this.size = 0;
      this.isOpen = true;
    });
  }

  write(level: LogLevel, source: string, message: string): void {
    if (!this.isOpen) return;

    this.tryTo(() => this.append(createLine(level, source, message)));
  }

  /** This session's log is kept on the next start, even if it ends normally. */
  markCrashed(): void {
    this.hasCrashed = true;
  }

  close(): void {
    if (!this.isOpen) return;

    const end = this.hasCrashed ? CRASHED_END : CLEAN_END;
    this.tryTo(() => this.append(`${formatTimestamp(new Date())} ${end}\n`));
    this.isOpen = false;
  }

  private append(line: string): void {
    appendFileSync(this.file, line, PRIVATE_FILE);
    this.size += Buffer.byteLength(line);
    if (this.size > MAX_LOG_FILE_BYTES) this.removeOldestHalf();
  }

  private removeOldestHalf(): void {
    const log = readFileSync(this.file);
    const firstKeptLine = log.indexOf('\n', Math.floor(log.length / 2)) + 1;
    const kept = Buffer.concat([Buffer.from(TRIM_NOTE), log.subarray(firstKeptLine)]);
    const temporaryFile = `${this.file}.tmp`;

    writeFileSync(temporaryFile, kept, PRIVATE_FILE);
    renameSync(temporaryFile, this.file);
    this.size = kept.length;
  }

  // A native crash, a kill or a power cut runs none of our code, so it's found on the next start.
  private keepCrashedSession(): void {
    const stats = statSync(this.file, { throwIfNoEntry: false });
    if (!stats?.size) return;
    if (endedCleanly(readFileSync(this.file, 'utf8'))) return;

    const time = formatTimestamp(stats.mtime).replace(' ', '_').replace(/[:.]/g, '-');
    renameSync(this.file, join(this.folder, `${CRASH_LOG_FILE_PREFIX}${time}.log`));
  }

  private removeOldCrashLogs(): void {
    const crashLogs = readdirSync(this.folder)
      .filter((name) => name.startsWith(CRASH_LOG_FILE_PREFIX) && name.endsWith('.log'))
      .sort()
      .reverse();

    for (const name of crashLogs.slice(MAX_CRASH_LOG_FILES)) rmSync(join(this.folder, name));
  }

  // A full disk or a read-only folder must never break the app: logging just stops.
  private tryTo(action: () => void): void {
    try {
      action();
    } catch (error) {
      this.isOpen = false;
      console.error('logging stopped', error);
    }
  }
}
