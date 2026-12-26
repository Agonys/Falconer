import type { SessionState } from '@core/session/SessionState';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import type { SlotViews } from '@main/game/own/SlotViews';
import { sendClick } from '@main/game/own/sendClick';
import type { PreyView } from '@shared/views/Prey';

/** The Prey screen's view and clicks, each at most one message. */
export class PreyService {
  static buildView(
    { prey, gold, preyResult }: SessionState,
    previous: PreyView | null,
  ): PreyView | null {
    const isUnchanged = previous
      ? previous.prey === prey && previous.gold === gold && previous.result === preyResult
      : !prey;

    return isUnchanged ? previous : { prey, gold, result: preyResult };
  }

  constructor(private readonly slots: PlayingSlots & SlotViews) {}

  viewOf(slotId: string): PreyView | null {
    return this.slots.viewOf(slotId, 'prey');
  }

  /** The click on "Select": one `prey-pick`. */
  pick(slotId: string, slot: number, index: number): void {
    sendClick(this.slots, slotId, { type: 'prey-pick', slot, index });
  }

  /** The click on "New list": one `prey-list-reroll`. */
  rerollList(slotId: string, slot: number): void {
    sendClick(this.slots, slotId, { type: 'prey-list-reroll', slot });
  }
}
