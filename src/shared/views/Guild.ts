// The window's copy of `@core/guild`: core and shared import nothing from each other.

/** What the character's rank lets it do; `core/guild/guildPermissions.ts` decides. */
export interface GuildCan {
  invite: boolean;
  answerApplications: boolean;
  setRecruitment: boolean;
  renameRanks: boolean;
  readLog: boolean;
  seeDonatedGold: boolean;
  spendBank: boolean;
  claimLeadership: boolean;
}

export type GuildMemberActionType = 'promote' | 'demote' | 'hand-over' | 'kick';

export interface GuildMemberRow {
  name: string;
  isSelf: boolean;
  rankLevel: number;
  isOnline: boolean;
  level: number | null;
  /** As the game writes it (`knight`). */
  vocation: string | null;
  /** In ms since 1970; null while online, or when the game didn't say. */
  lastSeenAt: number | null;
  joinedAt: number;
  /** Points given in all, and what they are made of. */
  contribution: number;
  expeditionPoints: number;
  donatedGold: number;
  bankPoints: number;
  /** What the character's rank lets it do with this member. */
  actions: GuildMemberActionType[];
}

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

export interface GuildAltarItemView {
  itemId: number;
  name: string;
  goal: number;
  /** What the guild has of it for this altar, up to the goal. */
  gathered: number;
  isCovered: boolean;
  /** Still to be taken from the bank. */
  missing: number;
  owned: number;
  rerollPrice: number;
  canReroll: boolean;
}

export interface GuildAltarView {
  slot: number;
  isLocked: boolean;
  /** The perk burning, else the one it offers. */
  perk: { id: string; name: string; effect: string };
  /** When the perk burning goes out (ms since 1970); null: none burns. */
  litUntil: number | null;
  isFull: boolean;
  items: GuildAltarItemView[];
  rerollPrice: number;
  canReroll: boolean;
  canActivate: boolean;
}

export interface GuildOfferingsView {
  endsAt: number;
  altars: GuildAltarView[];
  unlockedCount: number;
  /** What the next altar takes; null: none left. */
  unlockPrice: number | null;
  canUnlock: boolean;
  activationPrice: number;
  bankItems: { itemId: number; name: string; amount: number; isAskedFor: boolean }[];
  ownItems: {
    itemId: number;
    name: string;
    count: number;
    inBank: number;
    isAskedFor: boolean;
  }[];
}

export interface GuildSummary {
  name: string;
  motd: string;
  tier: number;
  points: number;
  memberCap: number;
  /** The experience it adds, in percent; null until said. */
  bonusPercent: number | null;
  /** By rank level: member, vice-leader, leader. */
  rankTitles: string[];
  rankLevel: number;
  isLeader: boolean;
  can: GuildCan;
  members: GuildMemberRow[];
  bankGold: number;
  /** What the next member slot takes; null: the guild has them all. */
  nextSlot: { slot: number; points: number; gold: number; canUnlock: boolean } | null;
  recruitment: GuildRecruitment;
  applications: GuildApplication[];
  /** null while the game prepares the altars. */
  offerings: GuildOfferingsView | null;
  leaderAwaySince: number | null;
  /** Who leads once the leader leaves; null: nobody else is in it. */
  heirName: string | null;
}

/** What the Guild screen is told of a slot's character. */
export interface GuildView {
  isInGuild: boolean;
  /** null: in none, or the game's message wasn't as expected. */
  guild: GuildSummary | null;
  /** The history, newest first; null until asked for. */
  log: { at: number; text: string }[] | null;
  chat: { at: number; author: string; rankLevel: number; text: string }[] | null;
  /** The game's last answer to a guild click; `count` tells a new one from the same text. */
  notice: { text: string; isRefusal: boolean; count: number } | null;
}

/** What one click on the Guild screen asks: at most one game message. */
export type GuildAction =
  | { type: 'read-log' | 'read-chat' | 'leave' | 'disband' | 'claim-leadership' }
  | { type: 'invite' | 'party-invite' | GuildMemberActionType; name: string }
  | { type: 'answer-application'; name: string; isAccepted: boolean }
  | { type: 'rename-rank'; rankLevel: number; title: string }
  | { type: 'set-recruitment'; recruitment: GuildRecruitment }
  | { type: 'say'; text: string }
  | { type: 'deposit-gold'; amount: number }
  | { type: 'deposit-item'; itemId: number; amount: number }
  | { type: 'unlock-slot' | 'unlock-altar'; gold: number }
  | { type: 'reroll-perk'; slot: number; gold: number }
  | { type: 'reroll-item'; slot: number; index: number; itemId: number; gold: number }
  | { type: 'activate-altar'; slot: number; perkId: string; itemIds: number[]; gold: number };
