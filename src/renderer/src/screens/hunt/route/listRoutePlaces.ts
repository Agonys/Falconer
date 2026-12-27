import type { HuntRouteStop } from '@shared/views/HuntRoute';
import { moveStop } from './moveStop';

/** A stop being dragged over the route's places. */
export interface HeldStop {
  huntId: string;
  /** The place under the cursor, from 0; null while it is over none. */
  target: number | null;
  /** Dropped and on its way: the card shows in its new place, no empty spot. */
  isDropped: boolean;
}

export interface RoutePlace {
  stop: HuntRouteStop | undefined;
  /** The empty spot where the held card would drop. */
  isGap: boolean;
}

/**
 * The route's places as a drag would leave them: the order a drop on the held stop's target gives,
 * with the held one as an empty spot. The stops have no empty places between them, so a target past
 * the last one is the end.
 */
export function listRoutePlaces(
  stops: HuntRouteStop[],
  held: HeldStop | null,
  count: number,
): RoutePlace[] {
  const target = held?.target ?? null;
  const order = held && target !== null ? moveStop(stops, held.huntId, target) : stops;
  const gapId = target !== null && !held?.isDropped ? held?.huntId : undefined;

  return Array.from({ length: count }, (_, index) => {
    const stop = order[index];

    return { stop, isGap: stop !== undefined && stop.huntId === gapId };
  });
}
