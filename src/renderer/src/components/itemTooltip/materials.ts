import type { SheetItem } from '@shared/views/CharacterSheet';

/** What an item's tooltip, and a hunt's loot row, call a material. */
export const MATERIALS: Record<NonNullable<SheetItem['material']>, MaterialLook> = {
  imbuement: { label: 'Imbuement material', classes: 'text-loss' },
  creature: { label: 'Creature product', classes: 'text-loss' },
};

interface MaterialLook {
  label: string;
  classes: string;
}
