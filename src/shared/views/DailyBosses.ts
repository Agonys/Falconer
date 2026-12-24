// The window's copy of `@core/bosses`: core and shared import nothing from each other.

/** A boss of the game's daily bosses. */
export interface DailyBoss {
  /** `facelessBane`. */
  id: string;
  name: string;
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  outfitAddons: number;
  /** Why the player can't fight it (`cooldown`, `kills`, `key`, `bosses`); null: they can. */
  locked: string | null;
  /** When the timer of a fought boss ends (ms since 1970); null without one. */
  availableAt: number | null;
}

/** The daily bosses and their open rooms, once the player asked for them. */
export interface DailyBosses {
  /** Today's boosted boss; null without one. */
  boosted: { bossId: string; endsAt: number } | null;
  /** In the game's order. */
  bosses: DailyBoss[];
  /** Open rooms by boss id; a boss left out has none. */
  rooms: Record<string, number>;
}
