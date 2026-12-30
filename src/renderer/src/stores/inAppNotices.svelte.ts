import { noticePaneFor } from '@renderer/shell/notices/noticePaneFor';
import { changelogStore } from '@renderer/stores/changelog.svelte';
import { settingsStore } from '@renderer/stores/settings.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { Logger } from '@renderer/utils/Logger';
import {
  IN_APP_NOTICE_MS,
  type InAppNotification,
  inAppNotificationTitle,
  MAX_IN_APP_NOTICES,
  type PageNotice,
} from '@shared/notifications/inAppNotifications';
import { clockTime } from '@shared/time/clockTime';

function toPageNotice({ id, kind, characterName, raisedAt, text }: InAppNotification): PageNotice {
  const title = inAppNotificationTitle(kind);

  return { id, title, characterName, time: clockTime(new Date(raisedAt)), text };
}

/**
 * The in-app notifications on screen. A minimal pane draws its own (`NoticeStack`); elsewhere the
 * game page covers the window, so the cards are sent to it (`features/inAppNotices`).
 */
export class InAppNotices {
  /** Newest first. */
  private notifications = $state.raw<InAppNotification[]>([]);

  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  /** What each slot's game page was last sent. */
  private readonly sentToPages = new Map<string, string>();

  follow(): () => void {
    const stopRaised = window.falconer.subscribe('shell:in-app-notification', (notification) =>
      this.add(notification),
    );
    const stopDismissed = window.falconer.subscribe('game-views:notice-dismissed', ({ id }) =>
      this.dismiss(id),
    );

    return () => {
      stopRaised();
      stopDismissed();
    };
  }

  add(notification: InAppNotification): void {
    this.notifications = [notification, ...this.notifications];
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.notifications = this.notifications.filter((notification) => notification.id !== id);
  }

  /** Run from an effect: a card's time starts once Settings, which covers it, is closed. */
  countDown(): void {
    if (settingsStore.isOpen || changelogStore.isOpen) return;

    for (const { id } of this.notifications) {
      if (this.timers.has(id)) continue;

      this.timers.set(
        id,
        setTimeout(() => this.dismiss(id), IN_APP_NOTICE_MS),
      );
    }
  }

  /** A pane's cards; without a pane (an Insight page), everyone's. */
  shownIn(paneSlotId?: string): InAppNotification[] {
    return this.notifications
      .filter(
        ({ slotId }) =>
          paneSlotId === undefined || noticePaneFor(slotId, workspace.paneSlotIds) === paneSlotId,
      )
      .slice(0, MAX_IN_APP_NOTICES);
  }

  /** Run from an effect: each game page gets its pane's cards, none once it has no more. */
  sendToGamePages(): void {
    for (const { id: slotId, character } of workspace.slots) {
      const notices = character?.mode === 'minimal' ? [] : this.shownIn(slotId).map(toPageNotice);
      const message = JSON.stringify(notices);
      if (message === (this.sentToPages.get(slotId) ?? '[]')) continue;

      this.sentToPages.set(slotId, message);
      window.falconer
        .invoke('game-views:show-notices', { slotId, notices })
        .catch((error: unknown) => Logger.error('notices not shown in the game page', error));
    }
  }
}

export const inAppNotices = new InAppNotices();
