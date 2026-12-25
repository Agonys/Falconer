import { existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { Logger } from '@main/logging/Logger';
import { writeDurably } from './writeDurably';

type FileRead<Value> =
  | { kind: 'value'; value: Value; text: string }
  | { kind: 'missing' | 'unreadable' };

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

  /**
   * Writes the file, keeping what it held before as the copy. False: it held this already. A
   * failure throws.
   */
  save(value: Value): boolean {
    this.assertWritable();
    const text = JSON.stringify(value, null, 2);
    const previous = this.readPrevious();
    if (previous === text) return false;

    mkdirSync(dirname(this.file), { recursive: true });
    if (previous !== null) writeDurably(this.backupFile, previous);
    // Nothing to keep yet: better the same text twice than one file only.
    else if (!existsSync(this.backupFile)) writeDurably(this.backupFile, text);
    writeDurably(this.file, text);
    Logger.debug(`${basename(this.file)} saved`);

    return true;
  }

  private assertWritable(): void {
    if (this.isBlocked) throw new Error(`${basename(this.file)} is unreadable: left as it is`);
  }

  /** The file's text; null when there is none, or it was damaged since and is now set aside. */
  private readPrevious(): string | null {
    const read = this.read(this.file);
    if (read.kind === 'value') return read.text;
    if (read.kind === 'missing') return null;

    this.setAside(this.file);
    this.assertWritable();

    return null;
  }

  private read(file: string): FileRead<Value> {
    try {
      const text = readFileSync(file, 'utf8');
      const value = this.parse(JSON.parse(text));
      if (value !== null) return { kind: 'value', value, text };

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
