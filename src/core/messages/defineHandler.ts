import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';

/**
 * Applies one server message to the session state. It validates every field it reads and
 * ignores the message when one is wrong: the server changes without notice.
 */
export interface MessageHandler {
  type: string;
  handle: (message: GameMessage, state: SessionState) => void;
}

export function defineHandler(type: string, handle: MessageHandler['handle']): MessageHandler {
  return { type, handle };
}
