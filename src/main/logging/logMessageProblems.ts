import { messageProblems } from '@core/messages/MessageProblems';
import { Logger } from './Logger';

/** The game messages that went wrong, in the log: type and count, nothing they held. */
export function logMessageProblems(): void {
  messageProblems.report = ({ kind, type, count, error }) => {
    if (kind === 'unread') {
      Logger.warn(`message ${type}: not as expected, ${count} so far`);
      return;
    }

    Logger.error(`message ${type}: handling failed, ${count} so far`, error);
  };
}
