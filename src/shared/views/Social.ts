// The window's copy of `@core/social`: core and shared import nothing from each other.

export interface Friend {
  name: string;
  isOnline: boolean;
  level: number | null;
  /** As the game writes it (`knight`). */
  vocation: string | null;
  /** In ms since 1970; null while online, or when the game didn't say. */
  lastSeenAt: number | null;
}

export interface PartyCardMember {
  id: number;
  name: string;
  level: number;
  /** As the game writes it (`knight`). */
  vocation: string;
  isLeader: boolean;
  isSelf: boolean;
}

/** The party's supply costs, as the game's own party window reads them. */
export interface PartyCosts {
  isShared: boolean;
  /** The sharing, or its stop, waits for the others to accept. */
  waitingFor: 'sharing' | 'stopping' | null;
  isInHunt: boolean;
  /** An equal part of what was spent; null while costs aren't shared or nothing is listed. */
  averageGold: number | null;
  /** What this player pays at the settlement; negative: receives. */
  ownGold: number;
}

export interface PartyCard {
  members: PartyCardMember[];
  /** The player's own character leads. */
  isLeader: boolean;
  /** The player's own character accepts every proposal of the leader's. */
  isFollowingLeader: boolean;
  costs: PartyCosts;
  /** A vote to remove a member that is running. */
  kickVote: { targetId: number; yes: number; needed: number } | null;
}

/** What the Social screen is told of a slot's character. */
export interface SocialView {
  /** null until the game listed them. */
  friends: Friend[] | null;
  ignored: string[] | null;
  /** The last line that refused a social click; `count` tells a new one from the same text. */
  refusal: { text: string; count: number } | null;
  /** null: not in a party. */
  party: PartyCard | null;
}

export type PartyAction =
  | { type: 'party-leave' | 'party-share-costs' | 'party-stop-costs' }
  | { type: 'party-follow-leader'; isOn: boolean }
  | { type: 'party-promote' | 'party-kick'; targetId: number };

export type SocialAction =
  | {
      type: 'friend-add' | 'friend-remove' | 'ignore-add' | 'ignore-remove' | 'party-invite';
      name: string;
    }
  | PartyAction;
