import { noticePaneFor } from '@renderer/shell/notices/noticePaneFor';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { IN_APP_NOTICE_MS, MAX_IN_APP_NOTICES } from '@shared/notifications/inAppNotifications';

export interface MarketNotice {
  id: number;
  slotId: string;
  characterName: string;
  isDone: boolean;
  /** The server's own line. */
  message: string;
  /** ms since 1970. */
  raisedAt: number;
}

/**
 * The answers to the player's own "Confirm buy" and "Confirm sell", as cards at the top of the
 * pane. Read from minimal mode's `market` view; nothing is asked of the game.
 */
export class MarketNotices {
  /** Newest first. */
  private notices = $state.raw<MarketNotice[]>([]);

  private raisedCount = 0;

  /** The last answer's number each slot's view held; 0: none. */
  private readonly seenSeqs = new Map<string, number>();

  follow(): () => void {
    return ownViews.onTold('market', (slotId) => this.read(slotId));
  }

  /**
   * A slot's first view only says what was answered before this window loaded. An accept can't
   * come first: the offer had to be browsed.
   */
  read(slotId: string): void {
    const result = ownViews.get(slotId, 'market')?.result;
    const seenSeq = this.seenSeqs.get(slotId);
    this.seenSeqs.set(slotId, result?.seq ?? 0);
    if (seenSeq === undefined || !result || result.seq === seenSeq) return;
    if (result.action !== 'accept') return;

    this.add(slotId, result.isDone, result.message);
  }

  dismiss(id: number): void {
    this.notices = this.notices.filter((notice) => notice.id !== id);
  }

  /** A pane's cards: its character's, and those of one off screen (`noticePaneFor`). */
  shownIn(paneSlotId: string): MarketNotice[] {
    return this.notices
      .filter(({ slotId }) => noticePaneFor(slotId, workspace.paneSlotIds) === paneSlotId)
      .slice(0, MAX_IN_APP_NOTICES);
  }

  private add(slotId: string, isDone: boolean, message: string): void {
    const characterName = workspace.getSlot(slotId).character?.name;
    if (!characterName) return;

    this.raisedCount += 1;
    const id = this.raisedCount;
    const notice = { id, slotId, characterName, isDone, message, raisedAt: Date.now() };
    this.notices = [notice, ...this.notices];
    setTimeout(() => this.dismiss(id), IN_APP_NOTICE_MS);
  }
}

export const marketNotices = new MarketNotices();
