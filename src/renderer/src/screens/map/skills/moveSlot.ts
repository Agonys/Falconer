/**
 * A drag from one slot onto another swaps the two. `order` says, by slot, which of the bar's
 * slots its rule comes from; null while nothing moved.
 */
export function moveSlot(
  slots: readonly unknown[],
  order: (number | null)[] | null,
  from: number,
  to: number,
): (number | null)[] | null {
  const next = order ? [...order] : slots.map((rule, slot) => (rule ? slot : null));
  [next[from], next[to]] = [next[to], next[from]];
  // Back to where it was: nothing to save.
  const isUnmoved = next.every((source, slot) => (slots[slot] ? source === slot : source === null));

  return isUnmoved ? null : next;
}
