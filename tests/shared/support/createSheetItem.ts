import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ItemStats } from '@shared/views/Cyclopedia';
import { createItemStats } from './createItemStats';

type SheetItemFields = Partial<Omit<SheetItem, 'stats'>> & { stats?: Partial<ItemStats> };

/** An item the character has; without the fields given, a single one that does nothing. */
export function createSheetItem({ stats, ...fields }: SheetItemFields = {}): SheetItem {
  const kindId = fields.kindId ?? 1;

  return { kindId, itemId: kindId, count: 1, stats: createItemStats(stats), ...fields };
}
