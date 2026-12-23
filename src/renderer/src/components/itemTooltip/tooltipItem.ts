import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ItemStats } from '@shared/views/Cyclopedia';

/** What a tooltip is told of an item: a carried `SheetItem`, or less for one in a list. */
export type TooltipItem = Partial<Omit<SheetItem, 'stats' | 'itemId' | 'kindId'>> & {
  itemId: number;
  kindId: number;
  /** null: nothing known of what it does. */
  stats: ItemStats | null;
  /** Absent: the stats' name. */
  name?: string;
  /** The most one drop gives. */
  max?: number | null;
};
