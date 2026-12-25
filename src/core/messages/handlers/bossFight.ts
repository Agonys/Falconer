import { readRoomBossName } from '@core/bosses/readRoomBossName';
import { defineHandler } from '@core/messages/defineHandler';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** Nobody fighting yet, or any more: only the boss's name stays. */
function toWaitingBoss(name: string): NonNullable<SessionState['boss']> {
  return { creatureId: null, name, healthPercent: null, endsAt: null, isDefeated: false };
}

/** Into a boss room, named after its boss; out of one anywhere else. */
export const bossRoomEntered = defineHandler('instance-enter', (message, state) => {
  const { scenarioId } = message;
  if (!isString(scenarioId)) return false;

  const name = readRoomBossName(scenarioId);
  state.boss = name === null ? null : toWaitingBoss(name);
});

/**
 * A fight joined after its start is never told: the room's boss is then the monster with its
 * name, shown only once it has lost health (before, the fight may not have begun).
 */
export const bossAppear = defineHandler('creature-appear', (message, state) => {
  const { boss } = state;
  const { creature } = message;
  if (!boss || boss.isDefeated || boss.healthPercent !== null) return;
  if (!isRecord(creature)) return false;

  const { id, kind, name, healthPercent } = creature;
  if (kind !== 'monster' || name !== boss.name) return;
  if (!isFiniteNumber(id) || !isFiniteNumber(healthPercent)) return false;

  state.boss = {
    ...boss,
    creatureId: id,
    healthPercent: healthPercent < 100 ? healthPercent : null,
  };
});

/** The fight's start, without its time and then with it; `fight` null once it is over. */
export const bossFight = defineHandler('daily-boss-fight', (message, state) => {
  const { fight } = message;
  if (fight === null) {
    // A victory already said so: keep it.
    if (state.boss && !state.boss.isDefeated) state.boss = toWaitingBoss(state.boss.name);
    return;
  }
  if (!isRecord(fight) || !isFiniteNumber(fight.creatureId) || !isString(fight.name)) return false;

  const { creatureId, name, healthPercent, remainingMs } = fight;
  state.boss = {
    creatureId,
    name,
    healthPercent: isFiniteNumber(healthPercent) ? healthPercent : 100,
    endsAt: isFiniteNumber(remainingMs) ? Date.now() + remainingMs : null,
    isDefeated: false,
  };
});

export const bossHealth = defineHandler('creature-health', (message, state) => {
  const { boss } = state;
  const { id, healthPercent } = message;
  if (!boss || id !== boss.creatureId) return;
  if (!isFiniteNumber(healthPercent)) return false;
  if (boss.healthPercent === null && healthPercent >= 100) return;

  state.boss = { ...boss, healthPercent };
});

export const bossDefeated = defineHandler('daily-boss-victory', (message, state) => {
  const { bossName } = message;
  if (!isString(bossName)) return false;

  state.boss = { ...toWaitingBoss(bossName), isDefeated: true };
});
