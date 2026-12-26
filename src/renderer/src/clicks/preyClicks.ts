import { Logger } from '@renderer/utils/Logger';

/** The Prey screen's two actions. */
export const preyClicks = {
  pick(slotId: string, slot: number, index: number): void {
    window.falconer
      .invoke('game-views:prey-pick', { slotId, slot, index })
      .catch((error: unknown) => Logger.error('prey not picked', error));
  },

  reroll(slotId: string, slot: number): void {
    window.falconer
      .invoke('game-views:prey-reroll', { slotId, slot })
      .catch((error: unknown) => Logger.error('prey list not rerolled', error));
  },
};
