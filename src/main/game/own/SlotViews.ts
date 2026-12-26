import type { OwnViewName, OwnViews } from './ConnectionViews';

/** What the areas' services read their views through. */
export interface SlotViews {
  /** What our socket in the slot last told of a view; null before it came, or without it. */
  viewOf<Name extends OwnViewName>(slotId: string, name: Name): OwnViews[Name] | null;
}
