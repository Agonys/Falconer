/** The most monsters a character's Bestiary window tracks, as the game's own tracker does. */
export const MAX_TRACKED_MONSTERS = 10;

/** A monster the player added: with its look, so it draws before the game says anything. */
export interface TrackedMonster {
  /** Its bestiary species (`cobraScout`). */
  id: string;
  name: string;
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  isFavourite: boolean;
}

/**
 * Each character's tracked monsters, by character name, in the order they were added. A key
 * `character-<slot>` is a list from before that, waiting for the next character in that slot.
 */
export type TrackedMonsters = Record<string, TrackedMonster[]>;

function isColors(value: unknown): value is TrackedMonster['outfitColors'] {
  if (value === null) return true;

  const { head, body, legs, feet } = Object(value) as Record<string, unknown>;

  return [head, body, legs, feet].every((color) => Number.isInteger(color));
}

function isTrackedMonster(value: unknown): value is TrackedMonster {
  const { id, name, outfitId, outfitColors, isFavourite } = Object(value) as Record<
    string,
    unknown
  >;

  return (
    typeof id === 'string' &&
    typeof name === 'string' &&
    Number.isInteger(outfitId) &&
    isColors(outfitColors) &&
    typeof isFavourite === 'boolean'
  );
}

export function isTrackedMonsters(value: unknown): value is TrackedMonsters {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  return Object.values(value).every(
    (monsters) =>
      Array.isArray(monsters) &&
      monsters.length <= MAX_TRACKED_MONSTERS &&
      monsters.every(isTrackedMonster),
  );
}

/** The key a slot's list had before lists were kept by character name. */
export function slotListKey(slotId: string): string {
  return `character-${slotId}`;
}

/** The valid entries of every list: a bad one is left out alone. */
export function sanitizeTrackedMonsters(value: unknown): TrackedMonsters {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([name, monsters]) =>
      Array.isArray(monsters)
        ? [[name, monsters.filter(isTrackedMonster).slice(0, MAX_TRACKED_MONSTERS)]]
        : [],
    ),
  );
}
