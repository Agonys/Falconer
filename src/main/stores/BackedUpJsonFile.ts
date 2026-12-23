import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { Logger } from '@main/logging/Logger';

type FileRead<Value> = { kind: 'value'; value: Value } | { kind: 'missing' | 'unreadable' };

/**
 * A JSON file of things that can't be had again, with a copy beside it (`.bak`). A file that
 * can't be read is renamed aside, never written over, and the copy is used instead.
 */
export class BackedUpJsonFile<Value> {
  private readonly backupFile: string;
  /** An unreadable file couldn't be moved out of the way: writing would destroy it. */
  private isBlocked = false;

  constructor(
    private readonly file: string,
    /** null: not a file we can read whole. */
    private readonly parse: (stored: unknown) => Value | null,
    private readonly empty: () => Value,
  ) {
    this.backupFile = `${file}.bak`;
  }

  load(): Value {
    for (const file of [this.file, this.backupFile]) {
      const read = this.read(file);
      if (read.kind === 'value') {
        Logger.info(`${basename(file)} loaded`);

        return read.value;
      }
      if (read.kind === 'unreadable') this.setAside(file);
    }
    Logger.info(`${basename(this.file)}: nothing to read, starting empty`);

    return this.empty();
  }

  /** Writes the file, then its copy, each whole or not at all. A failure throws. */
  save(value: Value): void {
    if (this.isBlocked) throw new Error(`${basename(this.file)} is unreadable: left as it is`);

    const text = JSON.stringify(value, null, 2);
    mkdirSync(dirname(this.file), { recursive: true });
    for (const file of [this.file, this.backupFile]) {
      writeFileSync(`${file}.tmp`, text);
      renameSync(`${file}.tmp`, file);
    }
    Logger.debug(`${basename(this.file)} saved`);
  }

  private read(file: string): FileRead<Value> {
    try {
      const value = this.parse(JSON.parse(readFileSync(file, 'utf8')));
      if (value !== null) return { kind: 'value', value };

      Logger.warn(`${basename(file)} isn't what was expected`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { kind: 'missing' };

      Logger.warn(`${basename(file)} unreadable`, error);
    }

    return { kind: 'unreadable' };
  }

  private setAside(file: string): void {
    const aside = `${file}.unreadable-${Date.now()}`;
    try {
      renameSync(file, aside);
      Logger.warn(`${basename(file)} kept as ${basename(aside)}`);
    } catch (error) {
      this.isBlocked = true;
      Logger.error(`${basename(file)} couldn't be set aside: nothing will be written`, error);
    }
  }
}
