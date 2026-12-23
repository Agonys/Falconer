/** A click about one name: a friend, an ignored one, or someone to invite. */
export interface NameAction {
  type: 'friend-add' | 'friend-remove' | 'ignore-add' | 'ignore-remove' | 'party-invite';
  name: string;
}

/** A click on the party card. */
export type PartyAction =
  | { type: 'party-leave' | 'party-share-costs' | 'party-stop-costs' }
  | { type: 'party-follow-leader'; isOn: boolean }
  | { type: 'party-promote' | 'party-kick'; targetId: number };

/** What one click on the Social screen asks. */
export type SocialAction = NameAction | PartyAction;
