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
  /** 1 to 4: what a Bosstiary star pays depends on it. */
  classification: number;
  /** The Bosstiary stars the character unlocked for it. */
  stars: number;
}

/** An open room of a boss, as its list shows it. */
export interface DailyBossRoomListing {
  roomId: string;
  hostName: string;
  /** The members', in their order. */
  vocations: string[];
  seats: number;
  hasPassword: boolean;
}

/** The daily bosses and their open rooms, once the player asked for them. */
export interface DailyBosses {
  /** Today's boosted boss; null without one. */
  boosted: { bossId: string; endsAt: number } | null;
  bossPoints: number;
  /** In the game's order. */
  bosses: DailyBoss[];
  /** Open rooms by boss id; a boss left out has none. */
  rooms: Record<string, DailyBossRoomListing[]>;
}

export interface DailyBossRoomMember {
  characterId: number;
  name: string;
  level: number;
  vocation: string;
  isReady: boolean;
  /** The Bosstiary stars they lit on this run. */
  stars: number;
  /** Why the Start would be refused for them; null when it wouldn't. */
  lock: string | null;
  /** Fights the boss at part of their health, for a missing item. */
  isCursed: boolean;
}

/** The room the character is in. */
export interface DailyBossRoomView {
  bossId: string;
  bossName: string;
  /** null until the game said what the boss looks like. */
  look: (Look & { outfitAddons: number }) | null;
  youId: number;
  hostId: number;
  isPublic: boolean;
  hasPassword: boolean;
  isDeparting: boolean;
  seats: number;
  members: DailyBossRoomMember[];
  /** Oldest first; `from` is empty for the room's own lines. */
  chat: { from: string; text: string }[];
  /** The character's stars of this boss; null until the game said them. */
  bosstiary: { unlocked: number; classification: number; points: number } | null;
}

/** What the player asked of the room they are in. */
export type BossRoomAction =
  | { type: 'privacy'; isPublic: boolean; password?: string }
  | { type: 'stars'; stars: number }
  | { type: 'invite'; name: string }
  | { type: 'say'; text: string }
  | { type: 'ready'; isReady: boolean }
  | { type: 'start' }
  | { type: 'kick'; characterId: number };

/** What the player can click on a notice about a boss room. */
export type BossNoticeAnswer =
  | 'join-invite'
  | 'decline-invite'
  | 'start-fight'
  | 'cancel-start'
  | 'dismiss-change';

/** What a boss's room needs of the character, and the room it is in. Told without being asked. */
export interface DailyBossEntry {
  /** In town or on the training ground: a room can be opened or joined only from there. */
  isInTown: boolean;
  /** null until the game said. */
  staminaMs: number | null;
  /** null in no room. */
  room: DailyBossRoomView | null;
  /** An invitation waiting for an answer; `expiresAt` and `raisedAt`: in ms since 1970. */
  invite: { bossName: string; fromName: string; expiresAt: number; raisedAt: number } | null;
  /** The host's "Everyone is ready"; `change`: what took it back. */
  startCall: {
    change: { kind: 'left' | 'unready' | 'changed'; name: string | null } | null;
    raisedAt: number;
  } | null;
  /** Why the server refused the last thing asked of a room. */
  refusal: { reason: string; name: string | null } | null;
}
