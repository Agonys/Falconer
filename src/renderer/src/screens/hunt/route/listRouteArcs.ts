import type { RouteTimes } from './listRouteTimes';

/** The least of the loop a stop gets, so that ten stops' pictures don't sit on each other. */
export const MIN_ARC = 0.07;

/** A stop's piece of the loop, both out of the whole way round. */
export interface RouteArc {
  from: number;
  length: number;
}

/**
 * Each stop's piece: by its share of the round, over the least every stop gets. All alike while
 * any lap is unknown: there is nothing to measure them against.
 */
export function listRouteArcs({ stops }: RouteTimes): RouteArc[] {
  const spare = Math.max(0, 1 - stops.length * MIN_ARC);
  let from = 0;

  return stops.map(({ share }) => {
    const length = share === null ? 1 / stops.length : MIN_ARC + share * spare;
    const arc = { from, length };
    from += length;

    return arc;
  });
}
