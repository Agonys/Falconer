/** Where one window of the Character screen sits on its grid, in grid cells. */
export interface WindowPlace {
  x: number;
  y: number;
  w: number;
  /** Only where the player set a height; absent: as high as what's in it. */
  h?: number;
}

/**
 * The player's arrangements of the Character screen, shared by every character: one per grid
 * width (its number of columns), each by window id.
 */
export type CharacterLayouts = Record<string, Record<string, WindowPlace>>;

function isCells(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < 100_000;
}

function isWindowPlace(value: unknown): value is WindowPlace {
  const { x, y, w, h } = Object(value) as Record<string, unknown>;

  return isCells(x) && isCells(y) && isCells(w) && (h === undefined || isCells(h));
}

export function isCharacterLayouts(value: unknown): value is CharacterLayouts {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  return Object.values(value).every(
    (places) =>
      typeof places === 'object' && places !== null && Object.values(places).every(isWindowPlace),
  );
}
