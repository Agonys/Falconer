import type { CharacterSheet } from '@shared/views/CharacterSheet';

/**
 * The game's pictures, as `<img src>` URLs: main builds them from the game's own files on first
 * use and keeps them (`falconer-icon://`, docs/library.md). Animated where the game animates.
 */
const SCHEME = 'falconer-icon://';

/** `isStill`: the first frame only, for grids of many; animated ones there cost frame rate. */
export function itemIconUrl(itemId: number, { isStill = false } = {}): string {
  return `${SCHEME}item/${itemId}${isStill ? '?still=1' : ''}`;
}

/** Colours: head, body, legs, feet, as the game numbers them (`outfitColors`). */
export function outfitIconUrl(
  outfitId: number,
  colors?: { head: number; body: number; legs: number; feet: number },
): string {
  const query = colors ? `?colors=${colors.head}.${colors.body}.${colors.legs}.${colors.feet}` : '';

  return `${SCHEME}outfit/${outfitId}${query}`;
}

/** A player's own picture: still unless walking, on its mount only when asked. */
export function characterIconUrl(
  outfit: NonNullable<CharacterSheet['outfit']>,
  isWalking: boolean,
  isMounted: boolean,
): string {
  const { outfitId, colors, addons, mountId } = outfit;
  const query = new URLSearchParams({ addons: String(addons) });
  if (colors) query.set('colors', `${colors.head}.${colors.body}.${colors.legs}.${colors.feet}`);
  if (mountId !== null) query.set('mount', String(mountId));
  if (isMounted) query.set('mounted', '1');
  if (isWalking) query.set('walking', '1');

  return `${SCHEME}character/${outfitId}?${query}`;
}

/** A player's head and shoulders, framed like the game's header portrait: still, on foot. */
export function characterPortraitUrl(outfit: NonNullable<CharacterSheet['outfit']>): string {
  return `${characterIconUrl({ ...outfit, mountId: null }, false, false)}&portrait=1`;
}

/** The game's own spell icon (a GIF), by the spell's id in messages (`front-sweep`). */
export function spellIconUrl(spellId: string): string {
  return `${SCHEME}spell/${encodeURIComponent(spellId)}`;
}

/** The game's picture of an imbuement, by its id in messages (`vampirism-1`). */
export function imbuementIconUrl(imbuementId: string): string {
  return `${SCHEME}imbuement/${encodeURIComponent(imbuementId)}`;
}

/** One of the game's interface pictures, by its file's name (`prey-wildcard`). */
export function uiIconUrl(name: string): string {
  return `${SCHEME}ui/${name}`;
}
