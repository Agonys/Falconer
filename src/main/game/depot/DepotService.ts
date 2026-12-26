import type { AccountChestAction } from '@core/depot/AccountChestAction';
import { createAccountChestMessage } from '@core/depot/createAccountChestMessage';
import { createDepotState } from '@core/depot/DepotState';
import {
  createDepotOpenMessage,
  createDepotSortMessage,
  DEPOT_SORT_COOLDOWN_MS,
} from '@core/depot/depotMessages';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import { Logger } from '@main/logging/Logger';

/** The player's clicks in the depot and its Account chest, each at most one message. */
export class DepotService {
  constructor(private readonly slots: PlayingSlots) {}

  /** The click on "Depot": one `depot-open`, in the city alone. */
  open(slotId: string): void {
    const playing = this.slots.playing(slotId);
    if (!playing) return;

    const message = createDepotOpenMessage(playing.state.scenarioId);
    if (!message || !playing.send(message)) return;

    playing.state.depot = createDepotState();
    playing.changed();
  }

  /** The click that closes the depot window: one `depot-close`. */
  close(slotId: string): void {
    const playing = this.slots.playing(slotId);
    if (!playing?.state.depot) return;

    playing.send({ type: 'depot-close' });
    playing.state.depot = null;
    playing.changed();
  }

  /** The click on "Apply" under the depot's sort order: one `sort-depot`. */
  sort(slotId: string, categories: string[]): void {
    const playing = this.slots.playing(slotId);
    const depot = playing?.state.depot;
    if (!playing || !depot) return;

    const message = createDepotSortMessage(depot, categories, Date.now());
    if (!message || !playing.send(message)) return;

    playing.state.depot = { ...depot, sortReadyAt: Date.now() + DEPOT_SORT_COOLDOWN_MS };
    playing.changed();
  }

  /** The click in the Account chest tab: at most one `account-chest`. */
  clickAccountChest(slotId: string, action: AccountChestAction): void {
    const state = this.slots.playing(slotId)?.state;
    if (!state?.depot) return;

    const message = createAccountChestMessage(state.depot.chest, state.inventory, action);
    if (message) sendClick(this.slots, slotId, message);
    else Logger.info(`${slotId}: ${action.type} not sent, the chest isn't as it was clicked`);
  }
}
