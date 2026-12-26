import type { OwnConnections } from '@main/game/own/OwnConnections';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { GameViews } from '@main/views/GameViews';
import { isGameViewPlacements } from '@main/views/isGameViewPlacements';
import type { SlotSummaries } from '@main/views/SlotSummaries';
import {
  isPageNotice,
  MAX_IN_APP_NOTICES,
  type PageNotice,
} from '@shared/notifications/inAppNotifications';
import { isOwnViewName } from '@shared/views/isOwnViewName';
import type { OwnViewName } from '@shared/views/OwnViews';
import { isSlotRequest } from './isSlotRequest';

interface GameViewHandlers {
  'game-views:place': InvokeHandler<'game-views:place'>;
  'game-views:focus': InvokeHandler<'game-views:focus'>;
  'game-views:reload': InvokeHandler<'game-views:reload'>;
  'game-views:map': InvokeHandler<'game-views:map'>;
  'game-views:show-notices': InvokeHandler<'game-views:show-notices'>;
  'game-views:read-own-view': InvokeHandler<'game-views:read-own-view'>;
  'game-views:own-connect': InvokeHandler<'game-views:own-connect'>;
  'game-views:own-hand-back': InvokeHandler<'game-views:own-hand-back'>;
  'game-views:own-statuses': InvokeHandler<'game-views:own-statuses'>;
  'game-views:own-logout': InvokeHandler<'game-views:own-logout'>;
  'game-views:replay-slots': InvokeHandler<'game-views:replay-slots'>;
  'game-views:own-twitch': InvokeHandler<'game-views:own-twitch'>;
}

const MAX_NAME_LENGTH = 40;

function isOwnViewRequest(request: unknown): request is { slotId: string; name: OwnViewName } {
  return isSlotRequest(request) && isOwnViewName((Object(request) as { name?: unknown }).name);
}

function isConnectRequest(request: unknown): request is { slotId: string; characterName: string } {
  const name = (Object(request) as { characterName?: unknown }).characterName;

  return (
    isSlotRequest(request) &&
    typeof name === 'string' &&
    name.trim().length > 0 &&
    name.length <= MAX_NAME_LENGTH
  );
}

function isNoticesRequest(request: unknown): request is { slotId: string; notices: PageNotice[] } {
  const notices = (Object(request) as { notices?: unknown }).notices;

  return (
    isSlotRequest(request) &&
    Array.isArray(notices) &&
    notices.length <= MAX_IN_APP_NOTICES &&
    notices.every(isPageNotice)
  );
}

function isLogoutRequest(
  request: unknown,
): request is { slotId: string; keepHunting: boolean; keepTraining: boolean } {
  const { keepHunting, keepTraining } = Object(request) as Record<string, unknown>;

  return (
    isSlotRequest(request) && typeof keepHunting === 'boolean' && typeof keepTraining === 'boolean'
  );
}

function isTwitchRequest(request: unknown): request is { slotId: string; isClosed: boolean } {
  return (
    isSlotRequest(request) &&
    typeof (Object(request) as { isClosed?: unknown }).isClosed === 'boolean'
  );
}

export function createGameViewHandlers(
  gameViews: GameViews,
  ownConnections: OwnConnections,
  slotSummaries: SlotSummaries,
): GameViewHandlers {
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
    'game-views:reload': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        gameViews.reload(slotId);

        return undefined;
      },
    },
    'game-views:show-notices': {
      isValidRequest: isNoticesRequest,
      handle: ({ slotId, notices }) => {
        gameViews.showNotices(slotId, notices);

        return undefined;
      },
    },
    'game-views:map': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.mapOf(slotId),
    },
    'game-views:own-logout': {
      isValidRequest: isLogoutRequest,
      handle: ({ slotId, keepHunting, keepTraining }) =>
        ownConnections.logOut(slotId, { keepHunting, keepTraining }),
    },
    'game-views:read-own-view': {
      isValidRequest: isOwnViewRequest,
      handle: ({ slotId, name }) => ownConnections.viewOf(slotId, name),
    },
    'game-views:own-connect': {
      isValidRequest: isConnectRequest,
      handle: ({ slotId, characterName }) => {
        void ownConnections.connect(slotId, characterName);

        return undefined;
      },
    },
    'game-views:own-hand-back': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.handBack(slotId);

        return undefined;
      },
    },
    'game-views:own-twitch': {
      isValidRequest: isTwitchRequest,
      handle: ({ slotId, isClosed }) => {
        ownConnections.setTwitchClosed(slotId, isClosed);

        return undefined;
      },
    },
    'game-views:own-statuses': {
      isValidRequest: (request): request is null => request === null,
      handle: () => ownConnections.statuses,
    },
    'game-views:replay-slots': {
      isValidRequest: (request): request is null => request === null,
      handle: () => {
        slotSummaries.replay();

        return undefined;
      },
    },
  };
}
