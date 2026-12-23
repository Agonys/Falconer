import { constants, copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Logger } from '@main/logging/Logger';
import { BackedUpJsonFile } from '@main/stores/BackedUpJsonFile';
import {
  convertLegacyDropHistory,
  type DropData,
  isLegacyDropHistory,
} from './convertLegacyDropHistory';
import type { DropCounts, ItemCatalog } from './DropData';
import { parseDropCounts } from './parseDropCounts';
import { parseItemCatalog } from './parseItemCatalog';

/** `drop-history.json` and `item-catalog.json` in the data folder. */
export class DropFiles {
  private readonly historyFile: string;
  private readonly counts: BackedUpJsonFile<DropCounts>;
  private readonly catalog: BackedUpJsonFile<ItemCatalog>;
  /** The old file couldn't be kept aside: writing would destroy it. */
  private isBlocked = false;

  constructor(private readonly dataFolder: string) {
    this.historyFile = join(dataFolder, 'drop-history.json');
    this.counts = new BackedUpJsonFile(this.historyFile, parseDropCounts, () => ({}));
    this.catalog = new BackedUpJsonFile(
      join(dataFolder, 'item-catalog.json'),
      parseItemCatalog,
      () => ({}),
    );
  }

  /** What is kept; an old `drop-history.json` is turned into the two files first. */
  load(): DropData {
    const legacy = this.readLegacy();
    if (legacy) return this.convert(legacy);

    return { counts: this.counts.load(), catalog: this.catalog.load() };
  }

  saveCounts(counts: DropCounts): void {
    this.assertWritable();
    this.counts.save(counts);
  }

  saveCatalog(catalog: ItemCatalog): void {
    this.assertWritable();
    this.catalog.save(catalog);
  }

  private assertWritable(): void {
    if (this.isBlocked) throw new Error('the old drop history is not kept aside: left as it is');
  }

  private readLegacy(): Record<string, unknown> | null {
    try {
      const stored: unknown = JSON.parse(readFileSync(this.historyFile, 'utf8'));

      return isLegacyDropHistory(stored) ? stored : null;
    } catch {
      // Missing or unreadable: the backed up file deals with it.
      return null;
    }
  }

  private convert(legacy: Record<string, unknown>): DropData {
    const data = convertLegacyDropHistory(legacy);
    try {
      this.keepAside();
    } catch (error) {
      this.isBlocked = true;
      Logger.error('old drop history not copied: nothing will be written', error);

      return data;
    }
    try {
      // The catalog first: until the counts are written, the old file is converted again.
      this.saveCatalog(data.catalog);
      this.saveCounts(data.counts);
      Logger.info('drop history converted', { characters: Object.keys(data.counts).length });
    } catch (error) {
      Logger.error('converted drop history not saved', error);
    }

    return data;
  }

  private keepAside(): void {
    const aside = join(this.dataFolder, 'drop-history.before-conversion.json');
    const target = existsSync(aside) ? `${aside}.${Date.now()}` : aside;
    copyFileSync(this.historyFile, target, constants.COPYFILE_EXCL);
  }
}
