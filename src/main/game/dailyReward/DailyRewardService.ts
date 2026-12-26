import type { SessionState } from '@core/session/SessionState';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import type { SlotViews } from '@main/game/own/SlotViews';
import type { DailyRewardChoice } from '@shared/views/DailyReward';
import { createDailyRewardClaim } from './createDailyRewardClaim';

/** The daily reward's choices and its claim. */
export class DailyRewardService {
  static buildView(state: SessionState): DailyRewardChoice[] | null {
    return state.dailyReward?.choices ?? null;
  }

  constructor(private readonly slots: PlayingSlots & SlotViews) {}

  viewOf(slotId: string): DailyRewardChoice[] | null {
    return this.slots.viewOf(slotId, 'dailyReward');
  }

  /** The player's click on "Claim reward": one `claim-daily-reward`; false when nothing went out. */
  claim(slotId: string, itemId: number): boolean {
    const playing = this.slots.playing(slotId);
    const offer = playing?.state.dailyReward ?? null;
    const message = createDailyRewardClaim(offer, itemId, Date.now());
    if (!offer || !message || !playing?.send(message)) return false;

    offer.claimSentAt = Date.now();

    return true;
  }
}
