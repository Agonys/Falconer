import type { GameMessage } from '@core/protocol/messageTypes';
import type { NameAction, SocialAction } from './SocialAction';

/** The game calls friends "VIP". */
const NAME_MESSAGE_TYPES: Record<NameAction['type'], string> = {
  'friend-add': 'vip-add',
  'friend-remove': 'vip-remove',
  'ignore-add': 'ignore-add',
  'ignore-remove': 'ignore-remove',
  'party-invite': 'party-invite-name',
};

/** The one message a click sends; null without a name. */
export function createSocialMessage(action: SocialAction): GameMessage | null {
  switch (action.type) {
    case 'party-leave':
      return { type: 'party-leave' };
    case 'party-share-costs':
      return { type: 'party-costs-offer' };
    case 'party-stop-costs':
      return { type: 'party-costs-cancel' };
    case 'party-follow-leader':
      return { type: 'party-follow-leader', on: action.isOn };
    case 'party-promote':
      return { type: 'party-pass-leader', targetId: action.targetId };
    case 'party-kick':
      return { type: 'party-kick', targetId: action.targetId };
    default: {
      const name = action.name.trim();

      return name ? { type: NAME_MESSAGE_TYPES[action.type], name } : null;
    }
  }
}
