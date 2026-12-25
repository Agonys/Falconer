import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import type { MessageHandler } from './defineHandler';
import { messageProblems } from './MessageProblems';

/** Sends each server message to the handlers registered for its type. */
export class MessageRouter {
  private readonly handlersByType = new Map<string, MessageHandler['handle'][]>();

  constructor(
    handlers: readonly MessageHandler[],
    private readonly problems = messageProblems,
  ) {
    for (const { type, handle } of handlers) {
      const handles = this.handlersByType.get(type) ?? [];
      handles.push(handle);
      this.handlersByType.set(type, handles);
    }
  }

  /** Returns whether any handler reads this type of message. */
  dispatch(message: GameMessage, state: SessionState): boolean {
    const handles = this.handlersByType.get(message.type);
    if (!handles) {
      state.unhandledCounts[message.type] = (state.unhandledCounts[message.type] ?? 0) + 1;

      return false;
    }

    let isUnread = false;
    // One that throws leaves the message to the others.
    for (const handle of handles) {
      this.problems.guard(message.type, () => {
        if (handle(message, state) === false) isUnread = true;
      });
    }
    if (isUnread) this.problems.add('unread', message.type);

    return true;
  }
}
