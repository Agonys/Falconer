import { Logger } from '@main/logging/Logger';
import type {
  InAppNotification,
  InAppNotificationKind,
} from '@shared/notifications/inAppNotifications';

/**
 * Where a game event raises an in-app notification (`raise`): the window draws it. Nothing is
 * sent to the game, nothing is heard or shown outside the window.
 */
export class InAppNotices {
  private raisedCount = 0;

  constructor(
    private readonly show: (notification: InAppNotification) => void,
    private readonly isOn: (kind: InAppNotificationKind) => boolean,
    private readonly now: () => number = Date.now,
  ) {}

  /** Nothing while the kind is off in Settings → Notifications. */
  raise(slotId: string, characterName: string, kind: InAppNotificationKind, text: string): void {
    if (!this.isOn(kind)) return;

    this.raisedCount += 1;
    Logger.info(`in-app notification: ${kind} for ${characterName} (${slotId})`);
    this.show({ id: this.raisedCount, slotId, kind, characterName, text, raisedAt: this.now() });
  }
}
