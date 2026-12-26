import { applySentLootMessage } from '@core/dispatch/applySentLootMessage';
import { createLootClickMessage } from '@core/dispatch/createLootClickMessage';
import type { SellRules } from '@core/dispatch/DispatchState';
import { createDispatchMessage, createSellRulesMessage } from '@core/dispatch/dispatchMessages';
import type { LootClick } from '@core/dispatch/LootClick';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import type { LootSetups } from './LootSetups';

/** The slot's game page, for a loot click in regular mode. */
export interface LootPages {
  clickLoot(slotId: string, click: LootClick): boolean | Promise<boolean>;
}

/** The loot choices as last told, whichever mode told them. */
export type LootChoices = Pick<LootSetups, 'viewOf'>;

/** The loot choices of both modes, and minimal mode's Dispatch, each click at most one message. */
export class LootService {
  constructor(
    private readonly slots: PlayingSlots,
    private readonly pages: LootPages,
    private readonly choices: LootChoices,
  ) {}

  viewOf(slotId: string): ReturnType<LootChoices['viewOf']> {
    return this.choices.viewOf(slotId);
  }

  /** The click on a loot choice: over our socket when the character plays on it, else its page. */
  click(slotId: string, click: LootClick): boolean | Promise<boolean> {
    const playing = this.slots.playing(slotId);
    if (!playing) return this.pages.clickLoot(slotId, click);

    const message = createLootClickMessage(playing.state.dispatch, click);
    if (!message || !playing.send(message)) return false;

    // `set-auto-loot` gets no answer: the next click builds on what was sent.
    if (applySentLootMessage(playing.state, message)) playing.changed();

    return true;
  }

  /** The click on "Dispatch": one message, none while the game wouldn't send it. */
  dispatch(slotId: string): void {
    const dispatch = this.slots.playing(slotId)?.views.viewOf('sheet')?.dispatch;
    if (!dispatch) return;

    const message = createDispatchMessage(dispatch.reach, dispatch.cooldownEndsAt, Date.now());
    if (message) sendClick(this.slots, slotId, message);
  }

  /** The click on "Skip this one": the server's coming sale is off. */
  skipHuntSell(slotId: string): void {
    if (this.slots.playing(slotId)?.views.viewOf('sheet')?.dispatch.preview)
      sendClick(this.slots, slotId, { type: 'hunt-sell-skip' });
  }

  /** The click on a "Sell on its own when…" switch: one `set-hunt-sell-rules`. */
  setSellRules(slotId: string, rules: SellRules): void {
    const playing = this.slots.playing(slotId);
    if (!playing?.send(createSellRulesMessage(rules))) return;

    // The game takes the choice as made; it may not send it back.
    const { state } = playing;
    state.dispatch = { ...state.dispatch, sellRules: { ...rules } };
    playing.changed();
  }
}
