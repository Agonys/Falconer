import { Logger } from '@renderer/utils/Logger';
import { CLAIM_WAIT_MS, type DailyRewardChoice } from '@shared/views/DailyReward';

/** The last "Claim reward" clicked in a slot. */
export interface PendingClaim {
  /** Why no answer is coming; null while one may. */
  failure: string | null;
}

/** The daily reward each slot's own socket was offered, and the player's clicks about it. */
class DailyRewards {
  private offers = $state.raw<Record<string, DailyRewardChoice[] | null>>({});
  /** "Maybe later": until minimal mode is opened again. */
  private dismissed = $state<Record<string, boolean>>({});
  private claims = $state<Record<string, PendingClaim | null>>({});

  /** What the popup shows; null: no popup. */
  shownFor(slotId: string): DailyRewardChoice[] | null {
    return this.dismissed[slotId] ? null : (this.offers[slotId] ?? null);
  }

  /** A reward waits, its popup put off: the pane's button shows. */
  isPutOff(slotId: string): boolean {
    return Boolean(this.dismissed[slotId] && this.offers[slotId]);
  }

  claimOf(slotId: string): PendingClaim | null {
    return this.claims[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:daily-reward', ({ slotId, choices }) =>
      this.set(slotId, choices),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:daily-reward-view', { slotId })
      .then((choices) => {
        if (choices) this.set(slotId, choices);
      })
      .catch((error: unknown) => Logger.error('daily reward not read', error));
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

  private set(slotId: string, choices: DailyRewardChoice[] | null): void {
    this.offers = { ...this.offers, [slotId]: choices };
    // A new offer, or none: the last click is done with.
    this.claims[slotId] = null;
  }
}

export const dailyRewards = new DailyRewards();
