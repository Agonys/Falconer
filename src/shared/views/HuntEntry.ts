// The window's copy of `@core/hunt/HuntEntry`: core and shared import nothing from each other.

export interface HuntChoice {
  huntId: string;
  /** Which of the hunt's difficulties, from 0. */
  tier: number;
}

export interface CostsOffer {
  /** Sharing the hunt's costs, or no longer. */
  kind: 'on' | 'off';
  fromName: string;
  /** When the server stops waiting (ms since 1970, this machine's clock). */
  expiresAt: number;
}

export interface KickVoteCall {
  targetName: string;
  fromName: string;
  expiresAt: number;
}

export interface PartyInvite {
  fromId: number;
  fromName: string;
  members: { name: string; level: number }[];
}

export interface TransferOffer {
  fromName: string;
}

export interface TeamHunt extends HuntChoice {
  leaderName: string;
  members: TeamHuntMember[];
  /** The server waits for this character's answer. */
  canAnswer: boolean;
  isLeader: boolean;
  /** The party goes from one hunt straight to this one. */
  isChange: boolean;
}

export interface TeamHuntMember {
  name: string;
  level: number;
  isLeader: boolean;
  hasAccepted: boolean;
  hasArrived: boolean;
}

/**
 * What a hunt's button does: start it from the city, go straight to it from another hunt, or leave
 * it for the city.
 */
export type HuntAction = 'start' | 'change' | 'leave';

export type HuntEntryAnswer =
  | 'accept-party'
  | 'accept-party-and-proposals'
  | 'decline-party'
  | 'accept-transfer'
  | 'decline-transfer'
  | 'accept-hunt'
  | 'decline-hunt'
  | 'cancel-hunt'
  | 'dismiss-refusal'
  | 'accept-costs'
  | 'decline-costs'
  | 'accept-kick'
  | 'decline-kick';

/** Where the character is, as far as starting a hunt goes. */
export interface HuntPlace {
  /** The hunt it is in; null anywhere else. */
  huntId: string | null;
  isInCity: boolean;
  /** `none` alone, in a party of one too. */
  partyRole: 'none' | 'leader' | 'member';
}

/** The parts of the entry that show as a notice. */
export type HuntNotice =
  | 'partyInvite'
  | 'transferOffer'
  | 'team'
  | 'walkingTo'
  | 'leavingAt'
  | 'refusal'
  | 'costsOffer'
  | 'kickVote';

/** What the window shows of a hunt about to start, and of a party invitation. */
export interface HuntEntryView {
  place: HuntPlace;
  partyInvite: PartyInvite | null;
  transferOffer: TransferOffer | null;
  team: TeamHunt | null;
  /** The character walks to the mystic flame for this hunt. */
  walkingTo: HuntChoice | null;
  /** When the character is out of the hunt it leaves, in ms since 1970. */
  leavingAt: number | null;
  /** Why the last hunt didn't start, in the server's words. */
  refusal: string | null;
  costsOffer: CostsOffer | null;
  kickVote: KickVoteCall | null;
  /** When each notice was raised, in ms since 1970; 0 while it isn't up. */
  raisedAt: Record<HuntNotice, number>;
}
