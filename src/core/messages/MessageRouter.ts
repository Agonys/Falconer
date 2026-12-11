import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import type { MessageHandler } from './defineHandler';

/** Sends each server message to the handlers registered for its type. */
export class MessageRouter {
  private readonly handlersByType = new Map<string, MessageHandler['handle'][]>();

  constructor(handlers: readonly MessageHandler[]) {
    for (const { type, handle } of handlers) {
      const handles = this.handlersByType.get(type) ?? [];
      handles.push(handle);
      this.handlersByType.set(type, handles);
    }
  }

  /** Returns whether any handler read the message. */
  dispatch(message: GameMessage, state: SessionState): boolean {
    const handles = this.handlersByType.get(message.type);
    if (!handles) {
      state.unhandledCounts[message.type] = (state.unhandledCounts[message.type] ?? 0) + 1;

      return false;
    }

    for (const handle of handles) handle(message, state);

    return true;
  }
}
