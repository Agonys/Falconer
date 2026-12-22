import { defineHandler } from '@core/messages/defineHandler';
import type { SessionState } from '@core/session/SessionState';
import { speciesName } from '@core/session/speciesKey';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

const BOSS_SCENARIO_PREFIX = 'boss-';

/** Nobody fighting yet, or any more: only the boss's name stays. */
function toWaitingBoss(name: string): NonNullable<SessionState['boss']> {
  return { creatureId: null, name, healthPercent: null, endsAt: null, isDefeated: false };
}

/** Into a boss room, named by its id until the fight says the name; out of one anywhere else. */
export const bossRoomEntered = defineHandler('instance-enter', (message, state) => {
  const { scenarioId } = message;
  if (!isString(scenarioId)) return;

  state.boss = scenarioId.startsWith(BOSS_SCENARIO_PREFIX)
    ? toWaitingBoss(speciesName(scenarioId.slice(BOSS_SCENARIO_PREFIX.length)))
    : null;
});

/** The fight's start, without its time and then with it; `fight` null once it is over. */
export const bossFight = defineHandler('daily-boss-fight', (message, state) => {
  const { fight } = message;
  if (fight === null) {
    // A victory already said so: keep it.
    if (state.boss && !state.boss.isDefeated) state.boss = toWaitingBoss(state.boss.name);
    return;
  }
  if (!isRecord(fight) || !isFiniteNumber(fight.creatureId) || !isString(fight.name)) return;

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
  if (!boss || id !== boss.creatureId || !isFiniteNumber(healthPercent)) return;

  state.boss = { ...boss, healthPercent };
});

export const bossDefeated = defineHandler('daily-boss-victory', (message, state) => {
  const { bossName } = message;
  if (!isString(bossName)) return;

  state.boss = { ...toWaitingBoss(bossName), isDefeated: true };
});
