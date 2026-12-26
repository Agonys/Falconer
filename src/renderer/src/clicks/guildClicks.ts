import { Logger } from '@renderer/utils/Logger';
import type { GuildAction } from '@shared/views/Guild';

/** The Guild screen's clicks. */
export const guildClicks = {
  /** Whether it was sent: not once the guild or the rank says otherwise. */
  async act(slotId: string, action: GuildAction): Promise<boolean> {
    try {
      return await window.falconer.invoke('game-views:guild-action', { slotId, action });
    } catch (error) {
      Logger.error('guild action not sent', error);

      return false;
    }
  },
};
