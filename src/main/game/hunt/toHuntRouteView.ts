import type { SessionState } from '@core/session/SessionState';
import type { HuntRouteView } from '@shared/views/HuntRoute';

/** The character's hunt route; null until the game said it, `previous` while nothing changed. */
export function toHuntRouteView(
  { huntRoute, huntRouteRun, isPremium }: SessionState,
  previous: HuntRouteView | null,
): HuntRouteView | null {
  if (!huntRoute) return null;

  const { stops, active } = huntRoute;
  const leaderName = huntRouteRun?.leaderName ?? null;
  const isSame =
    previous !== null &&
    previous.stops === stops &&
    previous.activeIndex === active &&
    previous.leaderName === leaderName &&
    previous.isPremium === isPremium;

  return isSame ? previous : { stops, activeIndex: active, leaderName, isPremium };
}
