import type { CharacterSheet, SheetImbuement, SheetItem } from '@shared/views/CharacterSheet';

export interface ImbuableItem {
  /** The equipment slot it's worn in: `helmet`, `weapon`… */
  gearSlot: string;
  item: SheetItem;
  /** One per imbuement slot, in order; null is an empty one. */
  imbuements: (SheetImbuement | null)[];
}

/** Top to bottom as worn; a slot not named here comes after. */
const GEAR_ORDER = ['helmet', 'amulet', 'weapon', 'armor', 'shield', 'ring', 'legs', 'boots'];

function rankOf(gearSlot: string): number {
  const rank = GEAR_ORDER.indexOf(gearSlot);

  return rank === -1 ? GEAR_ORDER.length : rank;
}

/** An imbuement with no time left has faded: its slot is empty, as in the game. */
export function toImbuementSlots(item: SheetItem): (SheetImbuement | null)[] {
  return Array.from(
    { length: item.stats.imbuementSlots },
    (_, slot) =>
      item.imbuements?.find((entry) => entry.slot === slot && entry.remainingMs > 0) ?? null,
  );
}

/** The worn items that take imbuements. */
export function listImbuableItems(
  equipment: NonNullable<CharacterSheet['inventory']>['equipment'],
): ImbuableItem[] {
  return Object.entries(equipment)
    .flatMap(([gearSlot, item]) =>
      item && item.stats.imbuementSlots > 0
        ? [{ gearSlot, item, imbuements: toImbuementSlots(item) }]
        : [],
    )
    .sort((first, second) => rankOf(first.gearSlot) - rankOf(second.gearSlot));
}
