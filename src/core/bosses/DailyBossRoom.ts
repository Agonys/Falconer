/** An open room of a boss, as its list shows it (`daily-boss-rooms`). */
export interface DailyBossRoomListing {
  roomId: string;
  hostName: string;
  /** The members', in their order. */
  vocations: string[];
  seats: number;
  hasPassword: boolean;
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

/** The room the character is in (`daily-boss-room`). */
export interface DailyBossRoom {
  roomId: string;
  bossId: string;
  isPublic: boolean;
  hasPassword: boolean;
  /** Started: the group is on its way. */
  isDeparting: boolean;
  seats: number;
  hostId: number;
  /** The character's own id. */
  youId: number;
  members: DailyBossRoomMember[];
}

/** A line of the room's chat; `from` is empty for the room's own. */
export interface DailyBossChatLine {
  from: string;
  text: string;
}

/** Why the server refused the last thing asked of a room (`daily-boss-refused`). */
export interface DailyBossRefusal {
  reason: string;
  /** The player it names; null without one. */
  name: string | null;
}
