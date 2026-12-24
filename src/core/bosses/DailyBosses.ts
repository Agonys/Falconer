import type { OutfitColors } from '@core/session/SessionState';

/** A boss of the game's daily bosses (`daily-boss-status`). */
export interface DailyBoss {
  /** `facelessBane`. */
  id: string;
  name: string;
  outfitId: number;
  outfitColors: OutfitColors | null;
  outfitAddons: number;
  /** Why the player can't fight it (`cooldown`, `kills`, `key`, `bosses`); null: they can. */
  locked: string | null;
  /** When the timer of a fought boss ends (ms since 1970); null without one. */
  availableAt: number | null;
}

export interface DailyBosses {
  /** Today's boosted boss; null without one. */
  boosted: { bossId: string; endsAt: number } | null;
  /** In the game's order. */
  bosses: DailyBoss[];
}
