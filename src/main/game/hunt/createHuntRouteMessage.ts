import type { GameMessage } from '@core/protocol/messageTypes';
import {
  MAX_ROUTE_HUNTS,
  MIN_ROUTE_HUNTS,
  readRouteStartBlock,
} from '@shared/huntEntry/readRouteStartBlock';
import type { HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntRouteAction, HuntRouteStop, HuntRouteView } from '@shared/views/HuntRoute';
import type { HuntSummary } from '@shared/views/HuntSummary';

/** A stop may be kept as saved; a new or changed one must be a hunt and difficulty now open. */
function canSaveStops(
  saved: HuntRouteStop[],
  hunts: HuntSummary[],
  stops: HuntRouteStop[],
): boolean {
  if (stops.length > MAX_ROUTE_HUNTS) return false;
  if (new Set(stops.map(({ huntId }) => huntId)).size !== stops.length) return false;

  return stops.every(({ huntId, tier }) => {
    if (saved.some((stop) => stop.huntId === huntId && stop.tier === tier)) return true;

    const hunt = hunts.find(({ id }) => id === huntId);
    const chosen = hunt?.tiers.find(({ index }) => index === tier);

    return hunt !== undefined && !hunt.isClosed && chosen !== undefined && !chosen.isClosed;
  });
}

/**
 * The message of one click on the Route page; null when the game wouldn't take it. A save is the
 * whole route, as the game's page sends it; a running one keeps at least the fewest hunts.
 */
export function createHuntRouteMessage(
  route: HuntRouteView,
  entry: HuntEntryView,
  hunts: HuntSummary[],
  action: HuntRouteAction,
): GameMessage | null {
  switch (action.type) {
    case 'save': {
      const isTooShort = route.activeIndex !== null && action.stops.length < MIN_ROUTE_HUNTS;
      if (isTooShort || !canSaveStops(route.stops, hunts, action.stops)) return null;

      const stops = action.stops.map(({ huntId, tier }) => ({ huntId, tier }));

      return { type: 'set-hunt-route', stops };
    }
    case 'start':
      return route.activeIndex !== null || readRouteStartBlock(route, entry)
        ? null
        : { type: 'start-hunt-route' };
    case 'stop':
      return route.activeIndex === null ? null : { type: 'stop-hunt-route' };
  }
}
