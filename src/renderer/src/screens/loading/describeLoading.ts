import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';

export interface LoadingStep {
  text: string;
  /** Still on its way; false once it stopped, when only Reconnect starts it again. */
  isWaiting: boolean;
  /** Why it failed or closed. */
  detail: string | null;
}

function waiting(text: string): LoadingStep {
  return { text, isWaiting: true, detail: null };
}

function stopped(text: string, detail: string | null = null): LoadingStep {
  return { text, isWaiting: false, detail };
}

/**
 * What the loading panel says of a minimal character's socket. `awaited` names what the view
 * still lacks once the socket is in the game.
 */
export function describeLoading(
  status: OwnConnectionStatus | undefined,
  awaited: string,
): LoadingStep {
  if (!status) return stopped('Not connected');

  switch (status.state) {
    case 'finding':
      return waiting('Finding the character in this account…');
    case 'ticket':
      return waiting('Retrieving a ticket…');
    case 'connecting':
      return waiting('Connecting to the game…');
    case 'authenticating':
      return waiting('Authenticating…');
    case 'in-game':
      return waiting(`Loading ${awaited}…`);
    case 'failed':
      return stopped("Couldn't connect", status.detail);
    case 'closed':
      if (status.closedBy === 'elsewhere') return stopped('Played elsewhere', status.detail);
      if (status.closedBy === 'game-page') return stopped('Back in the game page', status.detail);

      return stopped('Disconnected', status.detail);
  }
}
