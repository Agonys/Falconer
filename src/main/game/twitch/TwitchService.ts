import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';

/**
 * The player's two Twitch clicks that send a message. The slot's player itself, and
 * `twitch-watching`, belong to the connection (`own/OwnConnection`).
 */
export class TwitchService {
  constructor(private readonly slots: PlayingSlots) {}

  /** The click: one `twitch-open`, which the game answers with `twitch-state`. */
  open(slotId: string): void {
    sendClick(this.slots, slotId, { type: 'twitch-open' });
  }

  /** The click on the broadcast switch: one `twitch-broadcast`. */
  setBroadcast(slotId: string, isOn: boolean): void {
    sendClick(this.slots, slotId, { type: 'twitch-broadcast', on: isOn });
  }
}
