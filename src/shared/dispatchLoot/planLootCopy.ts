import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import type { HuntLoot } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';
import { buildLootPresetRows } from './buildLootPresetRows';

export interface LootCopyPlan {
  /** What one import changes on the target; empty when there is nothing left to copy. */
  entries: LootCodeEntry[];
  /** Items whose destination the target can't take; their Take is still copied. */
  skippedCount: number;
  /** The hunt's items a mark can be on: coins aren't. */
  listedCount: number;
}

type Preset = LootSetup['preset'];

/**
 * The source's Take and destination of the hunt's items, as far as the target can have them: an
 * item whose destination it can't take keeps its own. Null while the game hasn't said either
 * one's choices, or the prices that say what the shop buys.
 */
export function planLootCopy(
  loot: readonly HuntLoot[],
  source: Preset,
  target: Preset,
  npcPrices: Record<number, number>,
): LootCopyPlan | null {
  const isSaid = (preset: Preset): boolean =>
    preset.disabledLootIds !== null && preset.markedItemIds !== null;
  if (!isSaid(source) || !isSaid(target) || Object.keys(npcPrices).length === 0) return null;

  const sourceRows = buildLootPresetRows(loot, source, npcPrices).filter((row) => !row.isCoin);
  const targetRows = new Map(
    buildLootPresetRows(loot, target, npcPrices).map((row) => [row.itemId, row]),
  );
  const entries: LootCodeEntry[] = [];
  let skippedCount = 0;

  for (const { itemId, isTaken, destination } of sourceRows) {
    const current = targetRows.get(itemId);
    if (!current) continue;

    const isBlocked = destination !== null && current.blocked[destination] !== null;
    if (isBlocked && current.destination !== destination) skippedCount += 1;

    const next = {
      itemId,
      autoLoot: isTaken === true,
      destination: isBlocked ? current.destination : destination,
    };
    if (next.autoLoot !== current.isTaken || next.destination !== current.destination) {
      entries.push(next);
    }
  }

  return { entries, skippedCount, listedCount: sourceRows.length };
}
