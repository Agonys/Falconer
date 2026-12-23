import type { DropHistoryKeeper } from '@main/drops/DropHistoryKeeper';
import type { GameLibrary } from '@main/library/GameLibrary';
import type { Settings } from '@main/settings/Settings';
import type { Stores } from '@main/stores/createStores';
import type { PageLayers } from '@main/views/createPageLayers';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import {
  type AppUpdateControls,
  createAppUpdateHandlers,
} from './handlers/createAppUpdateHandlers';
import { createGameViewHandlers } from './handlers/createGameViewHandlers';
import { createSetOverlayHandler } from './handlers/createOverlayHandlers';
import { createWorkspaceHandlers } from './handlers/createWorkspaceHandlers';
import { pingHandler } from './handlers/pingHandler';
import type { InvokeHandler } from './InvokeHandler';

/** The update window's channels. The overlay's are below; every other one is the app window's. */
export type UpdateWindowChannel = Extract<InvokeChannel, `update:${string}`>;

/** The overlay page's channels. */
export type OverlayChannel = Extract<InvokeChannel, `overlay:${string}`>;

export type AppWindowChannel = Exclude<InvokeChannel, UpdateWindowChannel | OverlayChannel>;

/** One handler per channel of a window: a channel without one is a type error. */
export type InvokeHandlers<Channel extends InvokeChannel> = {
  [Name in Channel]: InvokeHandler<Name>;
};

export function createInvokeHandlers(
  stores: Stores,
  updates: AppUpdateControls,
  { gameViews, overlay, ownConnections, twitchPlayers, lootSetups }: PageLayers,
  library: GameLibrary,
  settings: Settings,
  drops: DropHistoryKeeper,
): InvokeHandlers<AppWindowChannel> {
  return {
    'app:ping': pingHandler,
    ...createWorkspaceHandlers(stores),
    ...createAppUpdateHandlers(updates),
    ...createGameViewHandlers(gameViews, ownConnections, lootSetups),
    'drops:view': {
      isValidRequest: (request): request is null => request === null,
      handle: () => drops.view(),
    },
    'shell:set-overlay': createSetOverlayHandler(overlay),
    'shell:loot-colors': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.gameViews.lootColors,
    },
    'library:item-names': {
      isValidRequest: (request): request is { ids: number[] } =>
        typeof request === 'object' &&
        request !== null &&
        Array.isArray((request as { ids?: unknown }).ids) &&
        (request as { ids: unknown[] }).ids.length <= 500 &&
        (request as { ids: unknown[] }).ids.every((id) => Number.isInteger(id)),
      handle: ({ ids }) => library.itemNames(ids),
    },
    'twitch-player:states': {
      isValidRequest: (request): request is null => request === null,
      handle: () => twitchPlayers.states,
    },
  };
}
