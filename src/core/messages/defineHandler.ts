import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';

/**
 * Applies one server message to the session state. It validates every field it reads and
 * ignores the message when one is wrong: the server changes without notice. It then returns
 * false, which gets the message counted and logged. A message it has no use for right now (no
 * hunt running, someone else's creature) is not one: it returns nothing.
 */
export interface MessageHandler {
  type: string;
  handle: (message: GameMessage, state: SessionState) => false | undefined;
}

export function defineHandler(type: string, handle: MessageHandler['handle']): MessageHandler {
  return { type, handle };
}
