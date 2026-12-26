import { createBossDefaultMessage } from '@core/bosstiary/createBossDefaultMessage';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';
import { createBestiaryUnlockMessage } from './createBestiaryUnlockMessage';

/** The player's clicks in the Bestiary and the Bosstiary, each at most one message. */
export class BestiaryService {
  constructor(private readonly slots: PlayingSlots) {}

  /** The click on "Bosstiary": one `bosstiary-request`. */
  openBosstiary(slotId: string): void {
    sendClick(this.slots, slotId, { type: 'bosstiary-request' });
  }

  /** The choice in a boss's "Default": one `bosstiary-pattern`; the server answers it. */
  setBossDefault(slotId: string, bossId: string, stars: number): void {
    const bosstiary = this.slots.playing(slotId)?.state.bosstiary ?? null;
    const message = createBossDefaultMessage(bosstiary, bossId, stars);
    if (message) sendClick(this.slots, slotId, message);
  }

  /** The click on "Unlock": one `bestiary-unlock`; false when nothing went out. */
  unlockStage(slotId: string, monsterId: string): boolean {
    const state = this.slots.playing(slotId)?.state;
    const stats = cyclopediaCatalog.get()?.monsters[monsterId];
    const message = state && createBestiaryUnlockMessage(state, monsterId, stats);

    return message ? sendClick(this.slots, slotId, message) : false;
  }
}
