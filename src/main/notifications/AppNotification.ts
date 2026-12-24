import type { NotificationEventId } from '@shared/settings/notificationSettings';

export interface AppNotification {
  title: string;
  body: string;
  /** The slot of the character it is about: a click brings the window forward. */
  slotId: string;
  /** Its event in Settings → Notifications: that sound plays. */
  eventId: NotificationEventId;
}
