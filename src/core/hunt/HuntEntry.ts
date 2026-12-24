/** Everything between the click that starts a hunt and being in it, as the server tells it. */
export interface HuntEntry {
  /** Someone asked the character to join their party; null once answered or joined. */
  partyInvite: PartyInvite | null;
  /** Someone on another world asked the character to join them; null once answered or joined. */
  transferOffer: TransferOffer | null;
  /** The party's hunt while its members accept and walk to the mystic flame. */
  team: TeamHunt | null;
  /** The character walks to the mystic flame for this hunt. */
  walkingTo: HuntChoice | null;
  /** When the character is out of the hunt it leaves (ms since 1970, this machine's clock). */
  leavingAt: number | null;
  /** Why the last hunt didn't start, in the server's words; null once dismissed or out of date. */
  refusal: string | null;
  /** A proposal about the party's costs waits for this character's answer. */
  costsOffer: CostsOffer | null;
  /** A vote to remove a member waits for this character's answer. */
  kickVote: KickVoteCall | null;
}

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
  /** Who is in the party already. */
  members: { name: string; level: number }[];
}

export interface TransferOffer {
  fromName: string;
}

export interface TeamHunt extends HuntChoice {
  leaderName: string;
  members: TeamHuntMember[];
  /** The server waits for this character's answer. Never the leader's: theirs is given. */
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
  /** At the mystic flame: the hunt begins once everyone is. */
  hasArrived: boolean;
}

/** What the player can click about it. */
export type HuntEntryAnswer =
  | 'accept-party'
  /** And from then on every proposal of the leader's, without being asked. */
  | 'accept-party-and-proposals'
  | 'decline-party'
  /** Moves to the inviter's world, into their party. */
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

export function createHuntEntry(): HuntEntry {
  return {
    partyInvite: null,
    transferOffer: null,
    team: null,
    walkingTo: null,
    leavingAt: null,
    refusal: null,
    costsOffer: null,
    kickVote: null,
  };
}
