import { Logger } from '@renderer/utils/Logger';
import type { HuntRouteAction, HuntRouteStop } from '@shared/views/HuntRoute';

/** Done once main took the click; the route's new view is told before that. */
function act(slotId: string, action: HuntRouteAction): Promise<void> {
  return window.falconer
    .invoke('game-views:hunt-route', { slotId, action })
    .catch((error: unknown) => Logger.error('hunt route not sent', error));
}

/** The player's clicks on the Route page, each one message. */
export const huntRouteClicks = {
  save(slotId: string, stops: HuntRouteStop[]): Promise<void> {
    // Plain objects: what a store holds can't cross to main.
    return act(slotId, {
      type: 'save',
      stops: stops.map(({ huntId, tier }) => ({ huntId, tier })),
    });
  },

  start(slotId: string): void {
    act(slotId, { type: 'start' });
  },

  stop(slotId: string): void {
    act(slotId, { type: 'stop' });
  },
};
