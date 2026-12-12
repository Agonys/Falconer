import { defineHandler } from '@core/messages/defineHandler';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber } from '@core/utils/validators';

/** Both `player-vitals` and `player-stats` carry the current health, mana and magic shield. */
export function readVitals(message: GameMessage, state: SessionState): void {
  const { health, maxHealth, mana, maxMana, manaShield, manaShieldMax, manaShieldMs } = message;
  const isComplete = [health, maxHealth, mana, maxMana].every(isFiniteNumber);
  if (!isComplete) return;

  const orNone = (value: unknown): number => (isFiniteNumber(value) ? value : 0);
  state.vitals = {
    health: health as number,
    maxHealth: maxHealth as number,
    mana: mana as number,
    maxMana: maxMana as number,
    manaShield: orNone(manaShield),
    manaShieldMax: orNone(manaShieldMax),
    manaShieldMs: orNone(manaShieldMs),
  };
}

export const playerVitals = defineHandler('player-vitals', readVitals);
