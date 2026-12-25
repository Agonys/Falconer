import { readCooldowns } from '@core/actionBar/readCooldowns';
import { defineHandler } from '@core/messages/defineHandler';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** `statuses`: `[{ id, remainingMs }]`, every effect on the player; absent: unchanged. */
function readStatusIds(statuses: unknown, state: SessionState): void {
  if (!Array.isArray(statuses)) return;

  state.statusIds = statuses.flatMap((status) =>
    isRecord(status) && isString(status.id) ? [status.id] : [],
  );
}

/**
 * Both `player-vitals` and `player-stats` carry the current health, mana and magic shield, and
 * the effects on the player and what is cooling down.
 */
export function readVitals(message: GameMessage, state: SessionState): boolean {
  readStatusIds(message.statuses, state);
  state.cooldowns = readCooldowns(state.cooldowns, message.cooldowns, Date.now());

  const { health, maxHealth, mana, maxMana, manaShield, manaShieldMax, manaShieldMs } = message;
  const isComplete = [health, maxHealth, mana, maxMana].every(isFiniteNumber);
  if (!isComplete) return false;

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

  return true;
}

export const playerVitals = defineHandler('player-vitals', (message, state) => {
  if (!readVitals(message, state)) return false;
});
