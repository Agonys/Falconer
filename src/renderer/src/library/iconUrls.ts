/**
 * The game's pictures, as `<img src>` URLs: main builds them from the game's own files on first
 * use and keeps them (`falconer-icon://`, docs/library.md). Animated where the game animates.
 */
const SCHEME = 'falconer-icon://';

export function itemIconUrl(itemId: number): string {
  return `${SCHEME}item/${itemId}`;
}

/** Colours: head, body, legs, feet, as the game numbers them (`outfitColors`). */
export function outfitIconUrl(
  outfitId: number,
  colors?: { head: number; body: number; legs: number; feet: number },
): string {
  const query = colors ? `?colors=${colors.head}.${colors.body}.${colors.legs}.${colors.feet}` : '';

  return `${SCHEME}outfit/${outfitId}${query}`;
}

/** The game's own spell icon (a GIF), by the spell's id in messages (`front-sweep`). */
export function spellIconUrl(spellId: string): string {
  return `${SCHEME}spell/${encodeURIComponent(spellId)}`;
}

/** One of the game's interface pictures, by its file's name (`prey-wildcard`). */
export function uiIconUrl(name: string): string {
  return `${SCHEME}ui/${name}`;
}
