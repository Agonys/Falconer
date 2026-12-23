import { RARITY_ORDER } from '@renderer/screens/hunt/loot/rarityOrder';
import { COIN_ITEM_IDS } from '@shared/dispatchLoot/buildDispatchRows';
import { type CharacterDrops, type DropHistory, HEARD_STEP_MS } from '@shared/views/DropHistory';
import type { LootRarity } from '@shared/views/HuntSummary';
import { type DropScope, entriesOf, rankOf, totalsOf } from './dropModel';

/** What one coin of each kind is worth: gold arrives as coins among the drops. */
const COIN_GOLD: Record<number, number> = { 3031: 1, 3035: 100, 3043: 10_000 };
/** A rate over less than this says nothing. */
export const MIN_RATE_MS = 60_000;
const MS_PER_HOUR = 3_600_000;

export interface Money {
  /** The items at their NPC price. */
  itemValue: number;
  /** The coins looted. */
  coins: number;
}

export interface DropTotals extends Money {
  itemCount: number;
  notable: Array<{ rarity: LootRarity; count: number }>;
  /** The longest any of them was heard hunting; null over all history. */
  sessionMs: number | null;
  /** null over all history, or until a minute was counted. */
  perHour: Money | null;
}

/** How long the character's hunt has been heard to run, up to now. */
export function countedMs({ huntCountedMs, huntHeardAt }: CharacterDrops, now: number): number {
  if (huntHeardAt === null) return huntCountedMs;

  // Past two steps without word, it isn't running for us.
  return huntCountedMs + Math.min(Math.max(0, now - huntHeardAt), HEARD_STEP_MS * 2);
}

function sumCharacter(history: DropHistory, entry: CharacterDrops, scope: DropScope) {
  const sum = { itemValue: 0, coins: 0, itemCount: 0, byRarity: new Map<LootRarity, number>() };
  for (const { itemId, rarity, count } of totalsOf(entry, scope)) {
    if (COIN_ITEM_IDS.has(itemId)) {
      sum.coins += (COIN_GOLD[itemId] ?? 0) * count;
      continue;
    }
    sum.itemCount += count;
    sum.itemValue += (history.items[itemId]?.npcValue ?? 0) * count;
    if (rarity) sum.byRarity.set(rarity, (sum.byRarity.get(rarity) ?? 0) + count);
  }

  return sum;
}

/**
 * The tiles. Characters count their hunts each over its own time, so the rate of several is the
 * sum of their rates, as on the Overview.
 */
export function summarizeTotals(
  history: DropHistory,
  scope: DropScope,
  lowestNotable: LootRarity,
  now: number,
): DropTotals {
  const entries = entriesOf(history, scope);
  const sums = entries.map((entry) => ({
    ...sumCharacter(history, entry, scope),
    ms: countedMs(entry, now),
  }));
  const isSession = scope.period === 'session';
  const rated = isSession ? sums.filter(({ ms }) => ms >= MIN_RATE_MS) : [];
  const rateOf = (amount: (sum: Money) => number): number =>
    rated.reduce((total, sum) => total + (amount(sum) / sum.ms) * MS_PER_HOUR, 0);
  const total = (amount: (sum: (typeof sums)[number]) => number): number =>
    sums.reduce((all, sum) => all + amount(sum), 0);

  return {
    itemValue: total((sum) => sum.itemValue),
    coins: total((sum) => sum.coins),
    itemCount: total((sum) => sum.itemCount),
    notable: RARITY_ORDER.filter((rarity) => rankOf(rarity) >= rankOf(lowestNotable))
      .reverse()
      .map((rarity) => ({ rarity, count: total((sum) => sum.byRarity.get(rarity) ?? 0) })),
    sessionMs: isSession ? Math.max(0, ...sums.map(({ ms }) => ms)) : null,
    perHour:
      rated.length > 0
        ? { itemValue: rateOf((sum) => sum.itemValue), coins: rateOf((sum) => sum.coins) }
        : null,
  };
}
