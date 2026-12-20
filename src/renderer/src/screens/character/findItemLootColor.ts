import { pickItemValue } from '@shared/lootColors/pickItemValue';
import { findLootColorRule, type LootColorSettings } from '@shared/settings/lootColors';
import type { SheetItem } from '@shared/views/CharacterSheet';

/** The colour of the first range the item's value is in; null when off or in none. */
export function findItemLootColor(
  item: SheetItem,
  settings: LootColorSettings | null,
): string | null {
  if (!settings?.isOn) return null;

  const value = pickItemValue({
    analyzerValue: item.analyzerValue,
    npc: item.npcValue ?? null,
    auction: item.auctionValue ?? null,
  });

  return findLootColorRule(settings.rules, value)?.color ?? null;
}
