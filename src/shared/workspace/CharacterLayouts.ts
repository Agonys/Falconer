/** Where one window of the Character screen sits on its grid, in grid cells. */
export interface WindowPlace {
  x: number;
  y: number;
  w: number;
  /** Only where the player set a height; absent: as high as what's in it. */
  h?: number;
}

/**
 * An arrangement of the Character screen: one per grid width (its number of columns), each by
 * window id.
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

/** The layouts of the characters that changed theirs with "Sync layout" off, by character name. */
export type OwnCharacterLayouts = Record<string, CharacterLayouts>;

export function isOwnCharacterLayouts(value: unknown): value is OwnCharacterLayouts {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  return Object.values(value).every(isCharacterLayouts);
}

/** The valid entries: a bad one is left out alone. */
export function sanitizeOwnCharacterLayouts(value: unknown): OwnCharacterLayouts {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, CharacterLayouts] =>
      isCharacterLayouts(entry[1]),
    ),
  );
}
