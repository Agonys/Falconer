import type { EventChannel, EventPayload } from '@shared/ipc/eventChannels';
import type { WebContents } from 'electron';

/**
 * The one way main pushes a message to a window: the channel and its payload are checked against
 * `EventChannels`. The caller makes sure the page is still there.
 */
export function sendEvent<Channel extends EventChannel>(
  page: WebContents,
  channel: Channel,
  payload: EventPayload<Channel>,
): void {
  page.send(channel, payload);
}
