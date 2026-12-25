import type { DropHistoryKeeper } from '@main/drops/DropHistoryKeeper';
import type { GameLibrary } from '@main/library/GameLibrary';
import { SavedActions } from '@main/savedActions/SavedActions';
import type { Settings } from '@main/settings/Settings';
import type { Stores } from '@main/stores/createStores';
import type { PageLayers } from '@main/views/createPageLayers';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { isMapOverlaySettings } from '@shared/settings/mapOverlays';
import {
  type AppUpdateControls,
  createAppUpdateHandlers,
} from './handlers/createAppUpdateHandlers';
import { createGameViewHandlers } from './handlers/createGameViewHandlers';
import { createSetOverlayHandler } from './handlers/createOverlayHandlers';
import { createSavedActionHandlers } from './handlers/createSavedActionHandlers';
import { createWorkspaceHandlers } from './handlers/createWorkspaceHandlers';
import { pingHandler } from './handlers/pingHandler';
import type { InvokeHandler } from './InvokeHandler';

/** The update window's channels. The overlay's are below; every other one is the app window's. */
export type UpdateWindowChannel = Extract<InvokeChannel, `update:${string}`>;

/** The overlay page's channels. */
export type OverlayChannel = Extract<InvokeChannel, `overlay:${string}`>;

export type AppWindowChannel = Exclude<InvokeChannel, UpdateWindowChannel | OverlayChannel>;

function isItemIdRequest(request: unknown): request is { ids: number[] } {
  if (typeof request !== 'object' || request === null) return false;

  const { ids } = request as { ids?: unknown };

  return Array.isArray(ids) && ids.length <= 500 && ids.every((id) => Number.isInteger(id));
}

/** One handler per channel of a window: a channel without one is a type error. */
export type InvokeHandlers<Channel extends InvokeChannel> = {
  [Name in Channel]: InvokeHandler<Name>;
};

export function createInvokeHandlers(
  stores: Stores,
  updates: AppUpdateControls,
  { gameViews, overlay, ownConnections, twitchPlayers, lootSetups, slotSummaries }: PageLayers,
  library: GameLibrary,
  settings: Settings,
  drops: DropHistoryKeeper,
): InvokeHandlers<AppWindowChannel> {
  return {
    'app:ping': pingHandler,
    ...createWorkspaceHandlers(stores),
    ...createAppUpdateHandlers(updates),
    ...createSavedActionHandlers(new SavedActions(stores.savedActions)),
    ...createGameViewHandlers(gameViews, ownConnections, lootSetups, slotSummaries),
    'drops:view': {
      isValidRequest: (request): request is null => request === null,
      handle: () => drops.view(),
    },
    'shell:set-overlay': createSetOverlayHandler(overlay),
    'shell:loot-colors': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.gameViews.lootColors,
    },
    'shell:show-frame-rate': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.gameViews.showFrameRate,
    },
    'shell:map-overlays': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.mapOverlays,
    },
    'shell:save-map-overlays': {
      isValidRequest: isMapOverlaySettings,
      handle: (mapOverlays) => {
        settings.replace({ ...settings.current, mapOverlays });

        return undefined;
      },
    },
    'library:item-names': {
      isValidRequest: isItemIdRequest,
      handle: ({ ids }) => library.itemNames(ids),
    },
    'library:item-descriptions': {
      isValidRequest: isItemIdRequest,
      handle: ({ ids }) => library.itemDescriptions(ids),
    },
    'twitch-player:states': {
      isValidRequest: (request): request is null => request === null,
      handle: () => twitchPlayers.states,
    },
  };
}
