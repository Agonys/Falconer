import type { LootedDrop, LootRarity, SessionState } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import {
  type CharacterDrops,
  type DropCatalogItem,
  type DropHistory,
  type DropTotal,
  HEARD_STEP_MS,
  RECENT_DROPS_MS,
  type RecentDrop,
} from '@shared/views/DropHistory';
import type { DropCounts, ItemCatalog } from './DropData';
import type { DropFiles } from './DropFiles';
import type { DropSink } from './DropSink';
import { toCatalogItem } from './toCatalogItem';

/** The most stacks kept for "Latest drops", however fast they come. */
export const MAX_RECENT = 5000;
/** Silence longer than this isn't counted as time in the hunt: we weren't hearing it. */
export const MAX_GAP_MS = 60_000;
/** The same stack heard again within this is the same drop (two connections of a character). */
const REPEAT_WINDOW_MS = 10 * 60_000;
/** Stacks remembered before the old ones are cleared out. */
const MAX_REMEMBERED = 2000;
/** A change is written this long after, with all that came meanwhile. */
export const SAVE_DELAY_MS = 15_000;
/** A save that failed is tried again this long after. */
export const SAVE_RETRY_MS = 60_000;
/** The window hears of changes at most this often. */
export const NOTIFY_DELAY_MS = 1000;

function addTo(
  totals: DropTotal[],
  itemId: number,
  rarity: LootRarity | null,
  count: number,
): void {
  const total = totals.find((entry) => entry.itemId === itemId && entry.rarity === rarity);
  if (total) total.count += count;
  else totals.push({ itemId, rarity, count });
}

type Session = Omit<CharacterDrops, 'character' | 'allTime'>;

function idsWhere(catalog: ItemCatalog, key: keyof DropCatalogItem): number[] {
  return Object.entries(catalog).flatMap(([itemId, item]) => (item[key] ? [Number(itemId)] : []));
}

/**
 * Every character's loot. Counts per character and item, and what is known of each item, are kept
 * across starts (`DropFiles`); current hunts and single drops are memory only.
 */
export class DropHistoryKeeper implements DropSink {
  private readonly counts: DropCounts;
  private readonly catalog: ItemCatalog;
  private readonly sessions = new Map<string, Session>();
  private recent: RecentDrop[] = [];
  /** Stacks counted lately, by character and the server's id, with when. */
  private readonly counted = new Map<string, number>();
  private areCountsUnsaved = false;
  private isCatalogUnsaved = false;
  private saveTimer: NodeJS.Timeout | null = null;
  private notifyTimer: NodeJS.Timeout | null = null;
  private listener: () => void = () => {};

  constructor(private readonly files: DropFiles) {
    const { counts, catalog } = files.load();
    this.counts = counts;
    this.catalog = catalog;
  }

  view(): DropHistory {
    const names = new Set([...Object.keys(this.counts), ...this.sessions.keys()]);

    return {
      characters: [...names].map((character) => this.viewOf(character)),
      recent: this.recent,
      items: this.catalog,
      creatureProductIds: idsWhere(this.catalog, 'isCreatureProduct'),
      imbuementMaterialIds: idsWhere(this.catalog, 'isImbuementMaterial'),
    };
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  /** A newer hunt of the character's: "This hunt" counts from nothing again. */
  startHunt(character: string, huntStartedAt: number): void {
    const session = this.sessionOf(character);
    if (session.huntStartedAt !== null && huntStartedAt <= session.huntStartedAt) return;

    session.huntStartedAt = huntStartedAt;
    session.hunt = [];
    session.huntCountedMs = 0;
    session.huntHeardAt = null;
    this.changed();
  }

  /** Adds the time the hunt was heard to run, in steps: it comes with every message. */
  heard(character: string, huntStartedAt: number, isRunning: boolean): void {
    const session = this.sessions.get(character);
    if (session?.huntStartedAt !== huntStartedAt) return;

    const now = Date.now();
    const gap = session.huntHeardAt === null ? null : now - session.huntHeardAt;
    if (isRunning && gap !== null && gap < HEARD_STEP_MS) return;
    if (!isRunning && gap === null) return;

    if (gap !== null && gap <= MAX_GAP_MS) session.huntCountedMs += gap;
    session.huntHeardAt = isRunning ? now : null;
    this.changed();
  }

  add(character: string, drop: LootedDrop, state: SessionState): void {
    if (this.isRepeat(character, drop)) return;
    if (drop.huntStartedAt !== null) this.startHunt(character, drop.huntStartedAt);

    const { itemId, rarity, count, at, huntStartedAt } = drop;
    this.counts[character] ??= {};
    const items = this.counts[character];
    items[itemId] = (items[itemId] ?? 0) + count;
    this.areCountsUnsaved = true;

    const session = this.sessionOf(character);
    if (huntStartedAt !== null && huntStartedAt === session.huntStartedAt) {
      addTo(session.hunt, itemId, rarity, count);
    }
    this.addRecent({ itemId, rarity, count, at, character });
    this.keepFacts(drop, state);

    this.saveTimer ??= setTimeout(() => this.save(), SAVE_DELAY_MS);
    this.changed();
  }

  /** Writes what is waiting, now: the app is closing. */
  flush(): void {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.save();
  }

  private isRepeat(character: string, { uid, itemId, count, at }: LootedDrop): boolean {
    if (uid === null) return false;

    const key = `${character} ${uid} ${itemId} ${count}`;
    const before = this.counted.get(key);
    if (before !== undefined && at - before < REPEAT_WINDOW_MS) return true;

    this.counted.set(key, at);
    if (this.counted.size > MAX_REMEMBERED) this.forgetOld(at);

    return false;
  }

  private forgetOld(now: number): void {
    for (const [key, at] of this.counted) {
      // In the order they came: the first recent one ends it, unless there are too many anyway.
      if (now - at < REPEAT_WINDOW_MS && this.counted.size <= MAX_REMEMBERED) return;

      this.counted.delete(key);
    }
  }

  private viewOf(character: string): CharacterDrops {
    const allTime = Object.entries(this.counts[character] ?? {}).map(([itemId, count]) => ({
      itemId: Number(itemId),
      rarity: this.catalog[Number(itemId)]?.rarity ?? null,
      count,
    }));
    const session = this.sessions.get(character) ?? {
      huntStartedAt: null,
      huntCountedMs: 0,
      huntHeardAt: null,
      hunt: [],
    };

    return { character, ...session, allTime };
  }

  private sessionOf(character: string): Session {
    let session = this.sessions.get(character);
    if (!session) {
      session = { huntStartedAt: null, huntCountedMs: 0, huntHeardAt: null, hunt: [] };
      this.sessions.set(character, session);
    }

    return session;
  }

  private addRecent(drop: RecentDrop): void {
    const kept = this.recent.filter(({ at }) => drop.at - at < RECENT_DROPS_MS);
    kept.push(drop);
    this.recent = kept.slice(-MAX_RECENT);
  }

  /** The latest said wins; what this drop doesn't say keeps what was known. */
  private keepFacts({ itemId, rarity, stats }: LootedDrop, state: SessionState): void {
    const before = this.catalog[itemId];
    const { creatureProductIds, imbuementMaterialIds } = state;
    const after = toCatalogItem({
      name: stats.name,
      rarity: rarity ?? before?.rarity ?? null,
      price: state.itemValues.npc[itemId] ?? before?.price ?? null,
      slot: stats.slot ?? before?.slot ?? null,
      // An empty list is one not told yet.
      isCreatureProduct:
        creatureProductIds.length > 0
          ? creatureProductIds.includes(itemId)
          : before?.isCreatureProduct === true,
      isImbuementMaterial:
        imbuementMaterialIds.length > 0
          ? imbuementMaterialIds.includes(itemId)
          : before?.isImbuementMaterial === true,
    });
    if (JSON.stringify(before) === JSON.stringify(after)) return;

    this.catalog[itemId] = after;
    this.isCatalogUnsaved = true;
  }

  private changed(): void {
    this.notifyTimer ??= setTimeout(() => {
      this.notifyTimer = null;
      this.listener();
    }, NOTIFY_DELAY_MS);
  }

  private save(): void {
    this.saveTimer = null;
    try {
      if (this.isCatalogUnsaved) {
        this.files.saveCatalog(this.catalog);
        this.isCatalogUnsaved = false;
      }
      if (this.areCountsUnsaved) {
        this.files.saveCounts(this.counts);
        this.areCountsUnsaved = false;
      }
    } catch (error) {
      Logger.error('drop history not saved', error);
      this.saveTimer = setTimeout(() => this.save(), SAVE_RETRY_MS);
    }
  }
}
