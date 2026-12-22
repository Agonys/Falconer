import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';

/** What an item can be clicked in: what is carried and, in the depot window, the depot. */
export type ItemContainers = NonNullable<CharacterSheet['inventory']> & {
  depot?: (SheetItem | null)[];
};
