/** Everything between the click that starts a hunt and being in it, as the server tells it. */
export interface HuntEntry {
  /** Someone asked the character to join their party; null once answered or joined. */
  partyInvite: PartyInvite | null;
  /** The party's hunt while its members accept and walk to the mystic flame. */
  team: TeamHunt | null;
  /** The character walks to the mystic flame for this hunt. */
  walkingTo: HuntChoice | null;
  /** When the character is out of the hunt it leaves (ms since 1970, this machine's clock). */
  leavingAt: number | null;
  /** Why the last hunt didn't start, in the server's words; null once dismissed or out of date. */
  refusal: string | null;
}

export interface HuntChoice {
  huntId: string;
  /** Which of the hunt's difficulties, from 0. */
  tier: number;
}

export interface PartyInvite {
  fromId: number;
  fromName: string;
  /** Who is in the party already. */
  members: { name: string; level: number }[];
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
  | 'accept-hunt'
  | 'decline-hunt'
  | 'cancel-hunt'
  | 'dismiss-refusal';

export function createHuntEntry(): HuntEntry {
  return { partyInvite: null, team: null, walkingTo: null, leavingAt: null, refusal: null };
}
