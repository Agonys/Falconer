/** An open room of a boss, as its list shows it (`daily-boss-rooms`). */
export interface DailyBossRoomListing {
  roomId: string;
  hostName: string;
  /** The members', in their order. */
  vocations: string[];
  hasPassword: boolean;
}

export interface DailyBossRoomMember {
  characterId: number;
  name: string;
  level: number;
  vocation: string;
  isReady: boolean;
}

/** The room the character is in (`daily-boss-room`). */
export interface DailyBossRoom {
  roomId: string;
  bossId: string;
  isPublic: boolean;
  hostId: number;
  /** The character's own id. */
  youId: number;
  members: DailyBossRoomMember[];
}

/** Why the server refused the last thing asked of a room (`daily-boss-refused`). */
export interface DailyBossRefusal {
  reason: string;
  /** The player it names; null without one. */
  name: string | null;
}
