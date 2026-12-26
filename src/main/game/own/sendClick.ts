import type { GameMessage } from '@core/protocol/messageTypes';
import type { PlayingSlots } from './PlayingSlots';

/** One message for one click, from the slot's character in the game. */
export function sendClick(slots: PlayingSlots, slotId: string, message: GameMessage): boolean {
  return slots.playing(slotId)?.send(message) ?? false;
}
