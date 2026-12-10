import type { InvokeChannel, InvokeRequest, InvokeResponse } from '@shared/ipc/invokeChannels';

/** Answers one invoke channel. The request comes from the window, so it's checked first. */
export interface InvokeHandler<Channel extends InvokeChannel> {
  isValidRequest(request: unknown): request is InvokeRequest<Channel>;
  handle(
    request: InvokeRequest<Channel>,
  ): InvokeResponse<Channel> | Promise<InvokeResponse<Channel>>;
}
