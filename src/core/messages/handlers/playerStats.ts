import { defineHandler } from '@core/messages/defineHandler';
import { readAttributes } from '@core/messages/readAttributes';
import type { SessionState } from '@core/session/SessionState';
import { readSkillPercents } from '@core/training/readSkillPercents';
import { isFiniteNumber, isString } from '@core/utils/validators';
import { readVitals } from './playerVitals';

/**
 * `huntSessionRemainingMs` is a number of ms, or null; absent: unchanged. (The message catalog
 * shows a string: the recorder redacts every key with an "n" in it.) Anything else is ignored.
 */
function readHuntSession(remaining: unknown, state: SessionState): void {
  if (remaining === null) {
    state.huntSessionEndsAt = null;
    return;
  }
  if (!isFiniteNumber(remaining) || remaining < 0) return;

  state.huntSessionEndsAt = Date.now() + remaining;
}

export const playerStats = defineHandler('player-stats', (message, state) => {
  const { level, vocation } = message;
  if (isFiniteNumber(level)) state.player.level = level;
  if (isString(vocation)) state.player.vocation = vocation;
  readVitals(message, state);
  if (isFiniteNumber(message.capacity)) state.capacity = message.capacity;
  if (isFiniteNumber(message.guildBonusPercent))
    state.guildBonusPercent = message.guildBonusPercent;

  const { healthRegen, manaRegen } = message;
  if (isFiniteNumber(healthRegen) && isFiniteNumber(manaRegen))
    state.regeneration = { health: healthRegen, mana: manaRegen };
  readHuntSession(message.huntSessionRemainingMs, state);
  state.attributes = readAttributes(message) ?? state.attributes;
  state.skillPercents = readSkillPercents(message) ?? state.skillPercents;

  const { experience, experienceNeeded, staminaMs, staminaDraining } = message;
  if ([experience, experienceNeeded, staminaMs].every(isFiniteNumber))
    state.progress = {
      experience: experience as number,
      experienceNeeded: experienceNeeded as number,
      staminaMs: staminaMs as number,
      isStaminaDraining: staminaDraining === true,
    };
});
