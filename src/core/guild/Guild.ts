/** What `guild-info` tells of the character's guild, besides its expeditions. */
export interface GuildDetails {
  name: string;
  /** The guild's own line; empty without one. */
  motd: string;
  memberCap: number;
  /** Lifetime points. */
  points: number;
  /** Gold already paid towards the member slots. */
  slotGold: number;
  /** By rank level: member, vice-leader, leader. */
  rankTitles: string[];
  /** The character's own rank level. */
  rankLevel: number;
  members: GuildMember[];
  recruitment: GuildRecruitment;
  /** Empty for a plain member: the game doesn't tell them. */
  applications: GuildApplication[];
  bankGold: number;
  /** null while the game prepares them. */
  offerings: GuildOfferings | null;
  /** The leader's absence, while the game lets someone claim the lead. */
  leaderAway: { since: number; claimRankLevel: number } | null;
}

export interface GuildMember {
  name: string;
  rankLevel: number;
  isOnline: boolean;
  /** null when the game didn't say. */
  level: number | null;
  /** As the game writes it (`knight`). */
  vocation: string | null;
  /** In ms since 1970; null while online, or when the game didn't say. */
  lastSeenAt: number | null;
  joinedAt: number;
  expeditionPoints: number;
  donatedGold: number;
  /** Points for the products put in the bank. */
  bankPoints: number;
}

/** Who may apply, sent back whole by `guild-set-recruitment`. */
export interface GuildRecruitment {
  isOpen: boolean;
  minLevel: number;
  /** As the game writes them; empty: all. */
  vocations: string[];
  note: string;
  isAutoAccepting: boolean;
}

export interface GuildApplication {
  name: string;
  level: number;
  vocation: string | null;
  message: string;
  at: number;
}

export interface GuildOfferings {
  /** When the altars ask for something new (ms since 1970). */
  endsAt: number;
  altars: GuildAltar[];
  /** Altars from this slot on are locked. */
  unlockedCount: number;
  /** What the next altar takes; null: none left. */
  unlockPrice: number | null;
  activationPrice: number;
  /** The creature products in the guild bank. */
  bankItems: GuildBankItem[];
  /** The creature products the character holds. */
  ownItems: GuildOwnItem[];
}

export interface GuildAltar {
  slot: number;
  perkId: string;
  /** What the perk gives, in its own unit. */
  perkValue: number;
  rerollPrice: number;
  items: GuildAltarItem[];
  /** The perk burning on it; null: none. */
  active: { perkId: string; value: number | null; until: number } | null;
}

export interface GuildAltarItem {
  itemId: number;
  name: string;
  goal: number;
  /** Already offered. */
  progress: number;
  /** In the guild bank. */
  bank: number;
  /** Held by the character. */
  owned: number;
  rerollPrice: number;
}

export interface GuildBankItem {
  itemId: number;
  name: string;
  amount: number;
  /** The slots of the altars that ask for it today. */
  askedBy: number[];
}

export interface GuildOwnItem {
  itemId: number;
  name: string;
  count: number;
}

/** One line of `guild-log`. */
export interface GuildLogEntry {
  at: number;
  kind: string;
  actor: string;
  subject: string;
  detail: string;
}

/** One line of the guild's chat (`guild-chat-history`, `chat-message`). */
export interface GuildChatLine {
  at: number;
  author: string;
  rankLevel: number;
  text: string;
}

/** The server's line about a guild click; `count` tells a new one from the same text. */
export interface GuildNotice {
  text: string;
  isRefusal: boolean;
  count: number;
}
