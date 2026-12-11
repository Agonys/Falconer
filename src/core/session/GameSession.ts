import { MESSAGE_HANDLERS } from '@core/messages/handlers';
import { MessageRouter } from '@core/messages/MessageRouter';
import type { GameMessage } from '@core/protocol/messageTypes';
import { createSessionState, type SessionState } from './SessionState';

const router = new MessageRouter(MESSAGE_HANDLERS);

/**
 * Where a session's messages come from: the page's own socket (regular mode, `PageTap`) or
 * ours (minimal mode, later). Everything after the source is shared.
 */
export interface MessageSource {
  /** Every server message, decoded. Returns a function that stops listening. */
  onMessage(listener: (message: GameMessage) => void): () => void;
}

/** One character's entry into the game: everything its server messages told so far. */
export class GameSession {
  private state = createSessionState();

  constructor(
    source: MessageSource,
    private readonly onChange: (state: SessionState) => void,
  ) {
    source.onMessage((message) => this.receive(message));
  }

  get snapshot(): SessionState {
    return this.state;
  }

  private receive(message: GameMessage): void {
    if (router.dispatch(message, this.state)) this.onChange(this.state);
  }
}
