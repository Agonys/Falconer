/**
 * A slot's own connection (minimal mode's socket):
 * - finding: looking for the character in the slot's account.
 * - ticket: asking the site for a ticket.
 * - connecting, authenticating, in-game: the socket (`OwnSocket`).
 * - closed: by us, the server, the network or a takeover; failed: before the socket opened.
 */
export type OwnConnectionState =
  | 'finding'
  | 'ticket'
  | 'connecting'
  | 'authenticating'
  | 'in-game'
  | 'closed'
  | 'failed';

/**
 * Who closed it: us (the app closing, a reconnect), the slot's game page entering again after a
 * switch back to regular (expected), another login (played elsewhere), the server, or the network
 * going silent (no pong).
 */
export type OwnConnectionCloser = 'us' | 'game-page' | 'elsewhere' | 'server' | 'network';

export interface OwnConnectionStatus {
  characterName: string;
  slotId: string;
  state: OwnConnectionState;
  /** The last ping's round trip. */
  latencyMs: number | null;
  /** Pongs so far: the connection is alive while this grows. */
  pongs: number;
  /** Why it failed or closed. */
  detail: string | null;
  /** Once closed. */
  closedBy: OwnConnectionCloser | null;
  /**
   * Failed because the site wants its own page (its Turnstile check, or its fingerprint isn't
   * known yet): the slot shows the site's page instead, for the player to go on there.
   */
  needsSite: boolean;
  /**
   * The slot's page has to be open while the character is in minimal mode: the ticket is asked
   * for through it. False once in the game, and for a connection that asks without the page.
   */
  needsPage: boolean;
  /**
   * The player has the slot in minimal mode: false from a switch back to regular. A window that
   * loaded again takes each slot's mode from here.
   */
  isMinimal: boolean;
  /** The game is told this character watches Twitch (`twitch-watching`): the stamina bonus. */
  isWatchingTwitch: boolean;
  /**
   * The player closed this slot's Twitch player (for this run): it stays closed, without the
   * stamina bonus, until opened again from the Character screen.
   */
  isTwitchClosed: boolean;
  /** When the state last changed, in milliseconds since the epoch. */
  since: number;
}
