import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { GameViews } from '@main/views/GameViews';
import { isGameViewPlacements } from '@main/views/isGameViewPlacements';

interface GameViewHandlers {
  'game-views:place': InvokeHandler<'game-views:place'>;
  'game-views:focus': InvokeHandler<'game-views:focus'>;
}

function isSlotRequest(request: unknown): request is { slotId: string } {
  return typeof (Object(request) as { slotId?: unknown }).slotId === 'string';
}

export function createGameViewHandlers(gameViews: GameViews): GameViewHandlers {
  return {
    'game-views:place': {
      isValidRequest: isGameViewPlacements,
      handle: (placements) => {
        void gameViews.place(placements);

        return undefined;
      },
    },
    'game-views:focus': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        gameViews.focus(slotId);

        return undefined;
      },
    },
  };
}
