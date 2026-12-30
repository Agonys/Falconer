import type { Changelog } from '@main/changelog/Changelog';
import type { DropHistoryKeeper } from '@main/drops/DropHistoryKeeper';
import { createAreaServices } from '@main/game/createAreaServices';
import { killRates } from '@main/killRates/KillRateKeeper';
import type { GameLibrary } from '@main/library/GameLibrary';
import { SavedActions } from '@main/savedActions/SavedActions';
import type { Settings } from '@main/settings/Settings';
import type { Stores } from '@main/stores/createStores';
import type { PageLayers } from '@main/views/createPageLayers';
import type { InvokeChannel } from '@shared/ipc/invokeChannels';
import { isBestiarySortSettings } from '@shared/settings/bestiarySort';
import { isMapOverlaySettings } from '@shared/settings/mapOverlays';
import { isRouteSortSettings } from '@shared/settings/routeSort';
import { createActionBarHandlers } from './handlers/createActionBarHandlers';
import {
  type AppUpdateControls,
  createAppUpdateHandlers,
} from './handlers/createAppUpdateHandlers';
import { createBattleHandlers } from './handlers/createBattleHandlers';
import { createBestiaryHandlers } from './handlers/createBestiaryHandlers';
import { createBossHandlers } from './handlers/createBossHandlers';
import { createDailyRewardHandlers } from './handlers/createDailyRewardHandlers';
import { createDepotHandlers } from './handlers/createDepotHandlers';
import { createGameViewHandlers } from './handlers/createGameViewHandlers';
import { createGuildHandlers } from './handlers/createGuildHandlers';
import { createHuntHandlers } from './handlers/createHuntHandlers';
import { createImbuingHandlers } from './handlers/createImbuingHandlers';
import { createItemHandlers } from './handlers/createItemHandlers';
import { createLootHandlers } from './handlers/createLootHandlers';
import { createMapZoomHandlers } from './handlers/createMapZoomHandlers';
import { createMarketHandlers } from './handlers/createMarketHandlers';
import { createSetOverlayHandler } from './handlers/createOverlayHandlers';
import { createPreyHandlers } from './handlers/createPreyHandlers';
import { createSavedActionHandlers } from './handlers/createSavedActionHandlers';
import { createSocialHandlers } from './handlers/createSocialHandlers';
import { createTwitchHandlers } from './handlers/createTwitchHandlers';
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
  changelog: Changelog,
): InvokeHandlers<AppWindowChannel> {
  const services = createAreaServices(ownConnections, gameViews, lootSetups);

  return {
    'app:ping': pingHandler,
    ...createWorkspaceHandlers(stores),
    ...createAppUpdateHandlers(updates),
    'shell:changelog-pending': {
      isValidRequest: (request): request is null => request === null,
      handle: () => changelog.unseen.length > 0,
    },
    ...createMapZoomHandlers(settings),
    ...createSavedActionHandlers(new SavedActions(stores.savedActions)),
    ...createGameViewHandlers(gameViews, ownConnections, slotSummaries),
    ...createBestiaryHandlers(services.bestiary),
    ...createBossHandlers(services.bosses),
    ...createActionBarHandlers(services.actionBar),
    ...createBattleHandlers(services.battle),
    ...createDailyRewardHandlers(services.dailyReward),
    ...createGuildHandlers(services.guild),
    ...createSocialHandlers(services.social),
    ...createImbuingHandlers(services.imbuing),
    ...createMarketHandlers(services.market),
    ...createTwitchHandlers(services.twitch),
    ...createDepotHandlers(services.depot),
    ...createHuntHandlers(services.hunts),
    ...createPreyHandlers(services.prey),
    ...createItemHandlers(services.items),
    ...createLootHandlers(services.loot),
    'drops:view': {
      isValidRequest: (request): request is null => request === null,
      handle: () => drops.view(),
    },
    'hunt-rates:view': {
      isValidRequest: (request): request is { character: string } =>
        typeof Object(request).character === 'string',
      handle: ({ character }) => killRates.view(character),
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
    'shell:key-bindings': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.keyboard,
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
    'shell:route-sort': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.routeSort,
    },
    'shell:save-route-sort': {
      isValidRequest: isRouteSortSettings,
      handle: (routeSort) => {
        settings.replace({ ...settings.current, routeSort });

        return undefined;
      },
    },
    'shell:bestiary-sort': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.bestiarySort,
    },
    'shell:save-bestiary-sort': {
      isValidRequest: isBestiarySortSettings,
      handle: (bestiarySort) => {
        settings.replace({ ...settings.current, bestiarySort });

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
