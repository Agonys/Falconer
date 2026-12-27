import { Logger } from '@renderer/utils/Logger';
import type { ImbuingAction } from '@shared/views/Imbuing';

/** The shrine window's clicks: each at most one message. */
export const imbuingClicks = {
  act(slotId: string, action: ImbuingAction): void {
    window.falconer
      .invoke('game-views:imbuing-action', { slotId, action })
      .catch((error: unknown) => Logger.error('imbuement request not sent', error));
  },
};
