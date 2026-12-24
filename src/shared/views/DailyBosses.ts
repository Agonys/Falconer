import type { LootRarity } from './HuntSummary';

// The window's copy of `@core/bosses`: core and shared import nothing from each other.

interface Look {
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
}

/** A boss of the game's daily bosses. */
export interface DailyBoss extends Look {
  /** `facelessBane`. */
  id: string;
  name: string;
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
  /** `look`: from the hunt catalog; null when no hunt has the monster. */
  species: { name: string; kills: number; look: Look | null }[];
  /** What its room takes per entry; null without one. */
  key: { name: string; held: number; hasAccess: boolean; trophy: string | null } | null;
  /** The bosses to defeat first. */
  bossesMissing: string[];
  loot: { itemId: number; name: string; rarity: LootRarity }[];
}

/** An open room of a boss, as its list shows it. */
export interface DailyBossRoomListing {
  roomId: string;
  hostName: string;
  /** The members', in their order. */
  vocations: string[];
  hasPassword: boolean;
}

/** The daily bosses and their open rooms, once the player asked for them. */
export interface DailyBosses {
  /** Today's boosted boss; null without one. */
  boosted: { bossId: string; endsAt: number } | null;
  /** In the game's order. */
  bosses: DailyBoss[];
  /** Open rooms by boss id; a boss left out has none. */
  rooms: Record<string, DailyBossRoomListing[]>;
}

/** What a boss's room needs of the character, and the room it is in. Told without being asked. */
export interface DailyBossEntry {
  /** In town or on the training ground: a room can be opened or joined only from there. */
  isInTown: boolean;
  /** null until the game said. */
  staminaMs: number | null;
  /** null in no room. */
  room: {
    bossId: string;
    bossName: string;
    hostName: string;
    isHost: boolean;
    memberCount: number;
  } | null;
  /** Why the server refused the last thing asked of a room. */
  refusal: { reason: string; name: string | null } | null;
}
