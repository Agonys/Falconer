import { Logger } from '@renderer/utils/Logger';

/** The player's clicks on the hunts' stars. */
export const huntFavoriteClicks = {
  set(slotId: string, huntId: string, isFavorite: boolean): void {
    window.falconer
      .invoke('game-views:set-hunt-favorite', { slotId, huntId, isFavorite })
      .catch((error: unknown) => Logger.error('favourite hunt not sent', error));
  },
};
