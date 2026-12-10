/**
 * Requests the window sends and the main process answers, by channel name. A channel added here
 * must get a handler in main/ipc/invokeHandlers.ts, or the build fails.
 */
export interface InvokeChannels {
  /** Checks the bridge: main answers at once with the time it got the request. */
  'app:ping': {
    request: { sentAtMs: number };
    response: { sentAtMs: number; answeredAtMs: number };
  };
}

export type InvokeChannel = keyof InvokeChannels;

export type InvokeRequest<Channel extends InvokeChannel> = InvokeChannels[Channel]['request'];

export type InvokeResponse<Channel extends InvokeChannel> = InvokeChannels[Channel]['response'];
