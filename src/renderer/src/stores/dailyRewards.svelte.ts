import { Logger } from '@renderer/utils/Logger';
import { CLAIM_WAIT_MS, type DailyRewardChoice } from '@shared/views/DailyReward';
import { ownViews } from './ownViews.svelte';

/** The last "Claim reward" clicked in a slot. */
export interface PendingClaim {
  /** Why no answer is coming; null while one may. */
  failure: string | null;
}

/** The player's clicks about the daily reward each slot's own socket was offered. */
class DailyRewards {
  /** "Maybe later": until minimal mode is opened again. */
  private dismissed = $state<Record<string, boolean>>({});
  private claims = $state<Record<string, PendingClaim | null>>({});

  constructor() {
    // A new offer, or none: the last click is done with.
    ownViews.onTold('dailyReward', (slotId) => {
      this.claims[slotId] = null;
    });
  }

  /** What the popup shows; null: no popup. */
  shownFor(slotId: string): DailyRewardChoice[] | null {
    return this.dismissed[slotId] ? null : ownViews.get(slotId, 'dailyReward');
  }

  /** A reward waits, its popup put off: the pane's button shows. */
  isPutOff(slotId: string): boolean {
    return Boolean(this.dismissed[slotId] && ownViews.get(slotId, 'dailyReward'));
  }

  claimOf(slotId: string): PendingClaim | null {
    return this.claims[slotId] ?? null;
  }

  /** The player's click on "Claim reward": one `claim-daily-reward`. */
  claim(slotId: string, itemId: number): void {
    const waiting = this.claims[slotId];
    if (waiting && waiting.failure === null) return;

    this.claims[slotId] = { failure: null };
    const claim = this.claims[slotId];
    const fail = (failure: string) => (claim.failure = failure);

    setTimeout(() => fail('No answer from the game.'), CLAIM_WAIT_MS);
    window.falconer
      .invoke('game-views:claim-daily-reward', { slotId, itemId })
      .then((isSent) => {
        if (!isSent) fail('Not sent: the character isn’t ready for it.');
      })
      .catch((error: unknown) => {
        Logger.error('daily reward not claimed', error);
        fail('Not sent.');
      });
  }

  dismiss(slotId: string): void {
    this.dismissed[slotId] = true;
  }

  reopen(slotId: string): void {
    this.dismissed[slotId] = false;
  }
}

export const dailyRewards = new DailyRewards();
