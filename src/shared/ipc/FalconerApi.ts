import type { EventChannel, EventPayload } from './eventChannels';
import type { InvokeChannel, InvokeRequest, InvokeResponse } from './invokeChannels';

/** What the preload puts on `window.falconer`: the window's only way to the main process. */
export interface FalconerApi {
  invoke<Channel extends InvokeChannel>(
    channel: Channel,
    request: InvokeRequest<Channel>,
  ): Promise<InvokeResponse<Channel>>;

  /** Returns the function that stops listening. */
  subscribe<Channel extends EventChannel>(
    channel: Channel,
    listener: (payload: EventPayload<Channel>) => void,
  ): () => void;
}
