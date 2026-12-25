import type { Slot } from '@renderer/types/slot';

/**
 * The panes' order in the document, the same whatever the tiles' order: CSS `order` places them.
 * A pane whose element moves loses what it has in the top layer (an open window) for good.
 */
export function sortForDom(slots: Slot[]): Slot[] {
  return [...slots].sort((first, second) => first.id.localeCompare(second.id));
}
