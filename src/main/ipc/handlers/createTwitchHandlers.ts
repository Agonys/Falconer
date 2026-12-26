import type { TwitchService } from '@main/game/twitch/TwitchService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { isSlotRequest } from './isSlotRequest';

type TwitchChannel = 'game-views:twitch-open' | 'game-views:twitch-broadcast';

function isBroadcastRequest(request: unknown): request is { slotId: string; isOn: boolean } {
  return (
    isSlotRequest(request) && typeof (Object(request) as { isOn?: unknown }).isOn === 'boolean'
  );
}

export function createTwitchHandlers(twitch: TwitchService): InvokeHandlers<TwitchChannel> {
  return {
    'game-views:twitch-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        twitch.open(slotId);

        return undefined;
      },
    },
    'game-views:twitch-broadcast': {
      isValidRequest: isBroadcastRequest,
      handle: ({ slotId, isOn }) => {
        twitch.setBroadcast(slotId, isOn);

        return undefined;
      },
    },
  };
}
