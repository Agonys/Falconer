import { createHash } from 'node:crypto';
import { basename } from 'node:path';
import { Logger } from '@main/logging/Logger';
import { BackedUpJsonFile } from './BackedUpJsonFile';
import { isEverythingKept } from './isEverythingKept';
import type { Migration } from './Migration';
import { writeDurably } from './writeDurably';

type StoredObject = Record<string, unknown>;

function toStoredObject(stored: unknown): StoredObject | null {
  const isObject = typeof stored === 'object' && stored !== null && !Array.isArray(stored);

  return isObject ? (stored as StoredObject) : null;
}

/**
 * One JSON file in the data folder. Whatever is read goes through the migrations and then
 * `sanitize`, which turns anything (an old version, a hand edit, nothing at all) into a valid value
 * with defaults. What the file held is never lost to that: a file that can't be read is renamed
 * aside and its `.bak` used, and one that is converted or loses a value is copied first.
 */
export class JsonFileStore<Value extends object> {
  private readonly file: BackedUpJsonFile<StoredObject | undefined>;
  /** The copy of the original couldn't be written: saving would destroy it. */
  private isBlocked = false;

  constructor(
    private readonly path: string,
    private readonly sanitize: (stored: unknown) => Value,
    /** The one at index N turns version N into N + 1. A file without a version is version 0. */
    private readonly migrations: readonly Migration[] = [],
  ) {
    this.file = new BackedUpJsonFile<StoredObject | undefined>(
      path,
      toStoredObject,
      () => undefined,
    );
  }

  /** The stored value; the defaults on a first start or when neither file can be read. */
  load(): Value {
    const stored = this.file.load();
    if (!stored) return this.sanitize(undefined);

    const version = typeof stored.version === 'number' ? stored.version : 0;
    const migrated = this.migrations
      .slice(version)
      .reduce((next, migrate) => migrate(next), stored);
    const value = this.sanitize(migrated);
    const isConverted = version !== this.migrations.length;
    const { version: _version, ...fields } = migrated;
    if (isConverted || !isEverythingKept(fields, value)) this.keepOriginal(stored);
    Logger.info(`${basename(this.path)} holds`, value);

    return value;
  }

  /** A failure throws: the caller (an IPC handler) logs it and tells the window. */
  save(value: Value): void {
    const name = basename(this.path);
    if (this.isBlocked) throw new Error(`${name} has no copy of its original: left as it is`);

    const version = this.migrations.length;
    const stored: StoredObject = { ...(version > 0 && { version }), ...value };
    if (this.file.save(stored)) Logger.info(`${name} saved`, value);
  }

  /** Named after what it holds, so the same original is copied once, however often it is read. */
  private keepOriginal(stored: StoredObject): void {
    const text = JSON.stringify(stored, null, 2);
    const hash = createHash('sha256').update(text).digest('hex').slice(0, 8);
    const copy = `${this.path}.original-${hash}`;
    try {
      writeDurably(copy, text);
      Logger.info(`${basename(this.path)}: the original is kept as ${basename(copy)}`);
    } catch (error) {
      this.isBlocked = true;
      Logger.error(`${basename(copy)} not written: nothing will be saved`, error);
    }
  }
}
