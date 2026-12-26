import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import type { ConnectionViews } from './ConnectionViews';

/** What a click works with: its character's state, and its one message. */
export interface Playing {
  state: SessionState;
  views: Pick<ConnectionViews, 'viewOf' | 'guild'>;
  /** False, and nothing sent, once the connection closed or was replaced, or was handed back. */
  send(message: GameMessage): boolean;
  /** The click changed the state: the window is told at once. */
  changed(): void;
}

/** What the areas' services click through. */
export interface PlayingSlots {
  /**
   * The slot's character in the game in minimal mode, for a click: null otherwise, so a click
   * that comes late changes nothing and tells the window nothing.
   */
  playing(slotId: string): Playing | null;
}
