import type { ItemContainers } from '@renderer/screens/character/ItemContainers';
import { listImbuableItems, toImbuementSlots } from '@renderer/screens/character/listImbuableItems';
import type { SheetImbuement, SheetItem } from '@shared/views/CharacterSheet';
import type { ItemTarget } from '@shared/views/ItemClick';

export interface ImbuingItem {
  target: ItemTarget;
  item: SheetItem;
  where: 'Worn' | 'Backpack' | 'Satchel';
  /** One per imbuement slot, in order; null is an empty one. */
  slots: (SheetImbuement | null)[];
}

/** Every item with imbuement slots: worn first, then the backpack's and the satchel's. */
export function listImbuingItems(inventory: ItemContainers): ImbuingItem[] {
  const worn = listImbuableItems(inventory.equipment).flatMap(({ gearSlot, item, imbuements }) => {
    if (item.uid === undefined) return [];

    const target: ItemTarget = {
      place: { container: 'equipment', slot: gearSlot },
      uid: item.uid,
    };

    return [{ target, item, where: 'Worn' as const, slots: imbuements }];
  });
  const carried = (['backpack', 'satchel'] as const).flatMap((container) =>
    inventory[container].flatMap((item, index) => {
      if (!item || item.uid === undefined || item.stats.imbuementSlots <= 0) return [];

      const target: ItemTarget = { place: { container, index }, uid: item.uid };
      const where = container === 'backpack' ? ('Backpack' as const) : ('Satchel' as const);

      return [{ target, item, where, slots: toImbuementSlots(item) }];
    }),
  );

  return [...worn, ...carried];
}
