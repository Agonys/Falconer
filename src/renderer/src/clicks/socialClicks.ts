import { Logger } from '@renderer/utils/Logger';
import type { SocialAction } from '@shared/views/Social';

/** The Social screen's clicks. */
export const socialClicks = {
  act(slotId: string, action: SocialAction): void {
    window.falconer
      .invoke('game-views:social-action', { slotId, action })
      .catch((error: unknown) => Logger.error('social action not sent', error));
  },
};
