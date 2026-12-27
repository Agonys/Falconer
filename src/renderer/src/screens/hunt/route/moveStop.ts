import type { HuntRouteStop } from '@shared/views/HuntRoute';

/**
 * The route with the hunt taken to another place, the ones between shifting over, as the game's
 * page drags it. A place past the last stop is the end. The same list when nothing moves.
 */
export function moveStop(stops: HuntRouteStop[], huntId: string, to: number): HuntRouteStop[] {
  const from = stops.findIndex((stop) => stop.huntId === huntId);
  const target = Math.max(0, Math.min(to, stops.length - 1));
  const moved = stops[from];
  if (!moved || target === from) return stops;

  const others = stops.toSpliced(from, 1);

  return others.toSpliced(target, 0, moved);
}
