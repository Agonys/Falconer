import { InAppNotices } from '@renderer/stores/inAppNotices.svelte';
import { settingsStore } from '@renderer/stores/settings.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { IN_APP_NOTICE_MS, type InAppNotification } from '@shared/notifications/inAppNotifications';
import { stubFalconerApi } from '@tests/renderer/support/stubFalconerApi';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function raised(id: number, slotId = 'slot-1'): InAppNotification {
  return { id, slotId, kind: 'levelUp', characterName: 'Test', text: 'Up.', raisedAt: 0 };
}

describe('InAppNotices', () => {
  let invoke: ReturnType<typeof stubFalconerApi>['invoke'];

  beforeEach(() => {
    vi.useFakeTimers();
    ({ invoke } = stubFalconerApi());
  });

  afterEach(() => {
    settingsStore.isOpen = false;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the newest three of a pane, newest first', () => {
    const notices = new InAppNotices();
    for (const id of [1, 2, 3, 4]) notices.add(raised(id));

    expect(notices.shownIn('slot-1').map(({ id }) => id)).toEqual([4, 3, 2]);
  });

  it('takes a card away after its time, counted once Settings is closed', () => {
    const notices = new InAppNotices();
    notices.add(raised(1));
    settingsStore.isOpen = true;
    notices.countDown();
    vi.advanceTimersByTime(IN_APP_NOTICE_MS);
    expect(notices.shownIn()).toHaveLength(1);

    settingsStore.isOpen = false;
    notices.countDown();
    vi.advanceTimersByTime(IN_APP_NOTICE_MS);
    expect(notices.shownIn()).toHaveLength(0);
  });

  it('sends a game page its cards only when they change', () => {
    const notices = new InAppNotices();
    const slotId = workspace.paneSlotIds[0];
    notices.add(raised(1, slotId));
    notices.sendToGamePages();
    notices.sendToGamePages();
    notices.dismiss(1);
    notices.sendToGamePages();

    expect(invoke).toHaveBeenCalledTimes(2);
    expect(invoke).toHaveBeenLastCalledWith('game-views:show-notices', { slotId, notices: [] });
  });
});
