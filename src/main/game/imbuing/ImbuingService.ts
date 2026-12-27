import { createImbuementMessage } from '@core/imbuing/createImbuementMessage';
import type { ImbuingAction } from '@core/imbuing/ImbuingAction';
import type { SessionState } from '@core/session/SessionState';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import { Logger } from '@main/logging/Logger';
import type { ImbuingView } from '@shared/views/Imbuing';

/** The shrine window's view and clicks. */
export class ImbuingService {
  static buildView(state: SessionState, previous: ImbuingView | null): ImbuingView | null {
    const { imbuing } = state;
    if (!imbuing.shrine && !imbuing.result) return null;

    // Replaced whole with every answer: the same object until then.
    return previous === imbuing ? previous : imbuing;
  }

  constructor(private readonly slots: PlayingSlots) {}

  /** A click in the window: at most one message. The server answers it. */
  act(slotId: string, action: ImbuingAction): void {
    const state = this.slots.playing(slotId)?.state;
    const message = state && createImbuementMessage(state, action);
    if (message) sendClick(this.slots, slotId, message);
    else Logger.info(`${slotId}: imbuement ${action.type} not sent, things aren't as clicked`);
  }
}
