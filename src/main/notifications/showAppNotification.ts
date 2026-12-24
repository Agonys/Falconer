import { Logger } from '@main/logging/Logger';
import { Notification } from 'electron';
import type { AppNotification } from './AppNotification';

/** Shown ones: one not referenced can be collected, and its click lost. */
const showing = new Set<Notification>();

/** The system's own notification (on Linux, whatever notification daemon runs). */
export function showAppNotification({ title, body }: AppNotification, onClick: () => void): void {
  if (!Notification.isSupported()) {
    Logger.warn('notification: system notifications not supported', { title, body });
    return;
  }

  Logger.info('notification: showing a notification', { title, body });
  // Silent: the app plays its own sound (`shell:play-sound`), not the system's on top.
  const notification = new Notification({ title, body, silent: true, timeoutType: 'never' });
  showing.add(notification);
  notification.on('click', () => {
    showing.delete(notification);
    onClick();
  });
  notification.on('show', () => Logger.debug('notification: the system shows it'));
  notification.on('failed', (_event, error) =>
    Logger.error('notification: the system refused it', error),
  );
  notification.on('close', () => showing.delete(notification));
  try {
    notification.show();
  } catch (error) {
    Logger.error('notification: notification failed', error);
    showing.delete(notification);
  }
}
