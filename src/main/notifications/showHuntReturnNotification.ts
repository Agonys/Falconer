import { Logger } from '@main/logging/Logger';
import { Notification } from 'electron';
import type { HuntReturnNotification } from './HuntReturnNotices';

/** Shown ones: one not referenced can be collected, and its click lost. */
const showing = new Set<Notification>();

/** The system's own notification (on Linux, whatever notification daemon runs). */
export function showHuntReturnNotification(
  { title, body }: HuntReturnNotification,
  onClick: () => void,
): void {
  if (!Notification.isSupported()) {
    Logger.warn('hunt return: system notifications not supported', { title, body });
    return;
  }

  Logger.info('hunt return: showing a notification', { title, body });
  // Silent: the app plays its own sound (`shell:play-sound`), not the system's on top.
  const notification = new Notification({ title, body, silent: true, timeoutType: 'never' });
  showing.add(notification);
  notification.on('click', () => {
    showing.delete(notification);
    onClick();
  });
  notification.on('show', () => Logger.debug('hunt return: the system shows it'));
  notification.on('failed', (_event, error) =>
    Logger.error('hunt return: the system refused it', error),
  );
  notification.on('close', () => showing.delete(notification));
  try {
    notification.show();
  } catch (error) {
    Logger.error('hunt return: notification failed', error);
    showing.delete(notification);
  }
}
