import type { HuntService } from '@main/game/hunt/HuntService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import {
  isHuntActionRequest,
  isHuntAnswerRequest,
  isHuntFavoriteRequest,
} from './isHuntEntryRequest';
import { isSlotRequest } from './isSlotRequest';

type HuntChannel =
  | 'game-views:hunts'
  | 'game-views:hunt-favorites-view'
  | 'game-views:set-hunt-favorite'
  | 'game-views:cyclopedia'
  | 'game-views:hunt-entry-view'
  | 'game-views:hunt-action'
  | 'game-views:hunt-entry-answer';

export function createHuntHandlers(hunts: HuntService): InvokeHandlers<HuntChannel> {
  return {
    'game-views:hunts': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => hunts.catalogOf(slotId),
    },
    'game-views:hunt-favorites-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => hunts.favoritesOf(slotId),
    },
    'game-views:set-hunt-favorite': {
      isValidRequest: isHuntFavoriteRequest,
      handle: ({ slotId, huntId, isFavorite }) => hunts.setFavorite(slotId, huntId, isFavorite),
    },
    'game-views:cyclopedia': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => hunts.requestCyclopedia(slotId),
    },
    'game-views:hunt-entry-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => hunts.entryViewOf(slotId),
    },
    'game-views:hunt-action': {
      isValidRequest: isHuntActionRequest,
      handle: ({ slotId, huntId, tier, action }) => {
        hunts.act(slotId, huntId, tier, action);

        return undefined;
      },
    },
    'game-views:hunt-entry-answer': {
      isValidRequest: isHuntAnswerRequest,
      handle: ({ slotId, answer }) => {
        hunts.answerEntry(slotId, answer);

        return undefined;
      },
    },
  };
}
