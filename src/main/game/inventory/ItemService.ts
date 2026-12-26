import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemAction, ItemTarget } from '@core/inventory/ItemClick';
import type { SessionState } from '@core/session/SessionState';
import { isInTown } from '@core/training/isInTown';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import { Logger } from '@main/logging/Logger';

/** The kind of the depot's item clicked: where hunts put it is where it is withdrawn to. */
function kindAt(state: SessionState, { place }: ItemTarget): number | undefined {
  if (place.container !== 'depot') return undefined;

  return state.depot?.slots?.[place.index]?.kindId;
}

/** The player's clicks on an item and on training, each at most one message. */
export class ItemService {
  constructor(private readonly slots: PlayingSlots) {}

  /**
   * The click in an item's menu, or a drop: at most one message, none when the item isn't
   * there any more. The server answers with what changed: nothing to keep here.
   */
  click(slotId: string, target: ItemTarget, action: ItemAction): void {
    const state = this.slots.playing(slotId)?.state;
    const inventory = state?.inventory;
    const lootDestination = state?.lootDestinations[kindAt(state, target) ?? -1];
    const containers = inventory && { ...inventory, depot: state.depot?.slots ?? undefined };
    const inTown = isInTown(state?.scenarioId ?? null);
    const message =
      containers && createItemMessage(containers, target, action, lootDestination, inTown);
    if (message) sendClick(this.slots, slotId, message);
    else Logger.info(`${slotId}: ${action.type} not sent, the item isn't as it was clicked`);
  }

  /** The click on the training panel's "Cancel": one `leave-training`. */
  leaveTraining(slotId: string): void {
    const playing = this.slots.playing(slotId);
    if (playing?.state.training) playing.send({ type: 'leave-training' });
  }
}
