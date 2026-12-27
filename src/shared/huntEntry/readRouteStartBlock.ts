import type { HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntRouteView } from '@shared/views/HuntRoute';

/** The game's own limits of a route. */
export const MIN_ROUTE_HUNTS = 5;
export const MAX_ROUTE_HUNTS = 10;

/** Why "Start route" would do nothing, by the game's own rules; null when it can be clicked. */
export function readRouteStartBlock(route: HuntRouteView, entry: HuntEntryView): string | null {
  const { place, team, walkingTo, leavingAt } = entry;
  if (route.isPremium === false) return 'A premium account can walk a hunt route.';
  if (route.stops.length < MIN_ROUTE_HUNTS)
    return `A hunt route needs at least ${MIN_ROUTE_HUNTS} hunts.`;
  if (place.partyRole === 'member') return 'Only the party leader can start the hunt route.';

  const isOnRoute = route.stops.some(({ huntId }) => huntId === place.huntId);
  if (!place.isInCity && !isOnRoute)
    return 'Start the route from the city, or while hunting one of its hunts.';
  if (team || walkingTo) return 'A hunt is already starting.';

  return leavingAt === null ? null : 'Already leaving the hunt.';
}
