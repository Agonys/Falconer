import type { SheetItem, SheetSkill } from '@shared/views/CharacterSheet';
import { getContext, setContext } from 'svelte';

/** The character whose items are on screen: what a tooltip compares them with. */
export interface Wearer {
  level: number | null;
  /** As players name it (`Elite Knight`); `None` while unknown. */
  vocation: string;
  skills: SheetSkill[];
  equipment: Record<string, SheetItem | null>;
}

const WEARER_KEY = Symbol('wearer');

export function setWearer(read: () => Wearer): void {
  setContext(WEARER_KEY, read);
}

/** Absent away from a character's screen: a hunt's loot, the drop history. */
export function getWearer(): (() => Wearer) | undefined {
  return getContext<(() => Wearer) | undefined>(WEARER_KEY);
}
