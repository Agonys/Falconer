/**
 * The shrine's count (the depot's included) moved on by what the character carries since: loot
 * comes in and things are used while the window is open, and the shrine isn't asked again.
 */
export function countOwned(
  itemId: number,
  available: number,
  carriedThen: Record<number, number>,
  carriedNow: Record<number, number>,
): number {
  return Math.max(0, available + (carriedNow[itemId] ?? 0) - (carriedThen[itemId] ?? 0));
}
