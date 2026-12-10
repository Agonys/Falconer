import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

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

  /** The remembered layout and rail, asked once before the window first draws. */
  'workspace:load': { request: null; response: WorkspacePreferences };

  /** Remembers them; sent whenever one of them changes. */
  'workspace:save': { request: WorkspacePreferences; response: undefined };
}

export type InvokeChannel = keyof InvokeChannels;

export type InvokeRequest<Channel extends InvokeChannel> = InvokeChannels[Channel]['request'];

export type InvokeResponse<Channel extends InvokeChannel> = InvokeChannels[Channel]['response'];
