// The window's copy of `@core/bosstiary`: core and shared import nothing from each other.

/** A boss of the game's Bosstiary, with the character's kills of it. */
export interface Boss {
  /** `facelessBane`. */
  id: string;
  name: string;
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  outfitAddons: number;
  kills: number;
  /** Stars opened, up to 3. */
  stars: number;
  /** The kills, in all, that open the next star; null: every star is open. */
  nextStarAt: number | null;
  /** 1 to 4: what its stars cost in gold. */
  classification: number;
  /** The stars lit by default on each run (`bosstiary-pattern`); 0: none. */
  defaultStars: number;
}

/** The game's Bosstiary (`bosstiary`), sent only when asked and after a default changed. */
export interface Bosstiary {
  points: number;
  kills: number;
  bosses: Boss[];
}
