import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { Logger } from '@main/logging/Logger';

/**
 * One JSON file in the data folder. Whatever is read goes through `sanitize`, which turns
 * anything (an old version, a hand edit, nothing at all) into a valid value with defaults.
 */
export class JsonFileStore<Value> {
  constructor(
    private readonly file: string,
    private readonly sanitize: (stored: unknown) => Value,
    /** For a big file saved often: what the log says of it, with its saves at debug level. */
    private readonly summarize?: (value: Value) => unknown,
  ) {}

  /** The stored value; the defaults on a first start or when the file can't be read. */
  load(): Value {
    const name = basename(this.file);

    try {
      const value = this.sanitize(JSON.parse(readFileSync(this.file, 'utf8')));
      Logger.info(`${name} loaded`, this.summarize ? this.summarize(value) : value);

      return value;
    } catch (error) {
      const isFirstStart = (error as NodeJS.ErrnoException).code === 'ENOENT';
      if (isFirstStart) Logger.info(`${name} not there yet: using the defaults`);
      else Logger.warn(`${name} unreadable: using the defaults`, error);

      return this.sanitize(undefined);
    }
  }

  /**
   * Writes a temporary file and renames it, so a crash mid-write never leaves half a file. A
   * failure throws: the caller (an IPC handler) logs it and tells the window.
   */
  save(value: Value): void {
    const temporaryFile = `${this.file}.tmp`;

    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(temporaryFile, JSON.stringify(value, null, 2));
    renameSync(temporaryFile, this.file);
    const saved = `${basename(this.file)} saved`;
    if (this.summarize) Logger.debug(saved, this.summarize(value));
    else Logger.info(saved, value);
  }
}
