import type { LootRarity, OutfitColors } from '@core/session/SessionState';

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
  minLevel: number;
  /** The kills its door asks (0: none), of each species or, with `isKillTotal`, of all. */
  killsRequired: number;
  kills: number;
  isKillTotal: boolean;
  species: { name: string; kills: number }[];
  /** What its room takes per entry; null without one. */
  key: { name: string; held: number; hasAccess: boolean; trophy: string | null } | null;
  /** The bosses to defeat first. */
  bossesMissing: string[];
  loot: { itemId: number; name: string; rarity: LootRarity }[];
  /** 1 to 4: what a Bosstiary star pays depends on it. */
  classification: number;
  /** The Bosstiary stars the character unlocked for it. */
  stars: number;
}

export interface DailyBosses {
  /** Today's boosted boss; null without one. */
  boosted: { bossId: string; endsAt: number } | null;
  /** The character's Bosstiary points. */
  bossPoints: number;
  /** In the game's order. */
  bosses: DailyBoss[];
}
