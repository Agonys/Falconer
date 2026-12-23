import type { LootedDrop, LootRarity, SessionState } from '@core/session/SessionState';
import { Logger } from '@main/logging/Logger';
import type { JsonFileStore } from '@main/stores/JsonFileStore';
import {
  type CharacterDrops,
  type DropHistory,
  type DropTotal,
  HEARD_STEP_MS,
  RECENT_DROPS_MS,
} from '@shared/views/DropHistory';
import type { DropSink } from './DropSink';

/** The most stacks kept for "Latest drops", however fast they come. */
export const MAX_RECENT = 5000;
/** Silence longer than this isn't counted as time in the hunt: we weren't hearing it. */
export const MAX_GAP_MS = 60_000;
/** Characters kept; the one that looted longest ago goes first. */
export const MAX_CHARACTERS = 50;
/** The same stack heard again within this is the same drop (two connections of a character). */
const REPEAT_WINDOW_MS = 10 * 60_000;
/** Stacks remembered before the old ones are cleared out. */
const MAX_REMEMBERED = 2000;
/** A change is written this long after, with all that came meanwhile. */
export const SAVE_DELAY_MS = 15_000;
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

/**
 * Every character's loot, kept across starts in `drop-history.json`. Bounded: totals are one
 * number per character, item and rarity, single drops are kept for minutes only, and there is a
 * cap on characters.
 */
export class DropHistoryKeeper implements DropSink {
  private readonly history: DropHistory;
  /** Stacks counted lately, by character and the server's id, with when. */
  private readonly counted = new Map<string, number>();
  private saveTimer: NodeJS.Timeout | null = null;
  private notifyTimer: NodeJS.Timeout | null = null;
  private listener: () => void = () => {};

  constructor(private readonly store: JsonFileStore<DropHistory>) {
    this.history = store.load();
  }

  view(): DropHistory {
    return this.history;
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  /** A newer hunt of the character's: "This hunt" counts from nothing again. */
  startHunt(character: string, huntStartedAt: number): void {
    const drops = this.dropsOf(character);
    if (drops.huntStartedAt !== null && huntStartedAt <= drops.huntStartedAt) return;

    drops.huntStartedAt = huntStartedAt;
    drops.hunt = [];
    drops.huntCountedMs = 0;
    drops.huntHeardAt = null;
    this.changed();
  }

  /** Adds the time the hunt was heard to run, in steps: it comes with every message. */
  heard(character: string, huntStartedAt: number, isRunning: boolean): void {
    const drops = this.history.characters.find((entry) => entry.character === character);
    if (drops?.huntStartedAt !== huntStartedAt) return;

    const now = Date.now();
    const gap = drops.huntHeardAt === null ? null : now - drops.huntHeardAt;
    if (isRunning && gap !== null && gap < HEARD_STEP_MS) return;
    if (!isRunning && gap === null) return;

    if (gap !== null && gap <= MAX_GAP_MS) drops.huntCountedMs += gap;
    drops.huntHeardAt = isRunning ? now : null;
    this.changed();
  }

  add(character: string, drop: LootedDrop, state: SessionState): void {
    if (this.isRepeat(character, drop)) return;
    if (drop.huntStartedAt !== null) this.startHunt(character, drop.huntStartedAt);

    const { itemId, rarity, count, at, huntStartedAt } = drop;
    const drops = this.dropsOf(character);
    drops.lastDropAt = at;
    addTo(drops.allTime, itemId, rarity, count);
    if (huntStartedAt !== null && huntStartedAt === drops.huntStartedAt) {
      addTo(drops.hunt, itemId, rarity, count);
    }
    this.addRecent({ itemId, rarity, count, at, character });

    this.keepFacts(drop, state);
    this.trimCharacters();
    this.changed();
  }

  /** Writes what is waiting, now: the app is closing. */
  flush(): void {
    if (!this.saveTimer) return;

    clearTimeout(this.saveTimer);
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

  private dropsOf(character: string): CharacterDrops {
    let drops = this.history.characters.find((entry) => entry.character === character);
    if (!drops) {
      drops = {
        character,
        lastDropAt: Date.now(),
        huntStartedAt: null,
        huntCountedMs: 0,
        huntHeardAt: null,
        allTime: [],
        hunt: [],
      };
      this.history.characters.push(drops);
    }

    return drops;
  }

  private addRecent(drop: DropHistory['recent'][number]): void {
    const kept = this.history.recent.filter(({ at }) => drop.at - at < RECENT_DROPS_MS);
    kept.push(drop);
    this.history.recent = kept.slice(-MAX_RECENT);
  }

  private keepFacts({ itemId, stats }: LootedDrop, state: SessionState): void {
    const { items } = this.history;
    const npcValue = state.itemValues.npc[itemId] ?? items[itemId]?.npcValue ?? null;
    items[itemId] = { stats, npcValue };
    const { creatureProductIds, imbuementMaterialIds } = state;
    if (creatureProductIds.length > 0) this.history.creatureProductIds = creatureProductIds;
    if (imbuementMaterialIds.length > 0) this.history.imbuementMaterialIds = imbuementMaterialIds;
  }

  private trimCharacters(): void {
    const { characters } = this.history;
    if (characters.length <= MAX_CHARACTERS) return;

    const oldest = characters.reduce((first, next) =>
      next.lastDropAt < first.lastDropAt ? next : first,
    );
    characters.splice(characters.indexOf(oldest), 1);
    this.history.recent = this.history.recent.filter(
      ({ character }) => character !== oldest.character,
    );
  }

  private changed(): void {
    this.saveTimer ??= setTimeout(() => this.save(), SAVE_DELAY_MS);
    this.notifyTimer ??= setTimeout(() => {
      this.notifyTimer = null;
      this.listener();
    }, NOTIFY_DELAY_MS);
  }

  private save(): void {
    this.saveTimer = null;
    try {
      this.store.save(this.history);
    } catch (error) {
      Logger.error('drop history not saved', error);
    }
  }
}
