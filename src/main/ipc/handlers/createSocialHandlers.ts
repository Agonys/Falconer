import type { SocialService } from '@main/game/social/SocialService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isSlotRequest } from './isSlotRequest';
import { isSocialActionRequest } from './isSocialActionRequest';

type SocialChannel = 'game-views:referrals' | 'game-views:social-action';

export function createSocialHandlers(social: SocialService): InvokeHandlers<SocialChannel> {
  return {
    'game-views:referrals': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => social.referralsOf(slotId),
    },
    'game-views:social-action': {
      isValidRequest: isSocialActionRequest,
      handle: ({ slotId, action }) => {
        social.act(slotId, action);

        return undefined;
      },
    },
  };
}
