import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isString } from '@core/utils/validators';
import { readVitals } from './playerVitals';

export const playerStats = defineHandler('player-stats', (message, state) => {
  const { level, vocation } = message;
  if (isFiniteNumber(level)) state.player.level = level;
  if (isString(vocation)) state.player.vocation = vocation;
  readVitals(message, state);
  if (isFiniteNumber(message.capacity)) state.capacity = message.capacity;

  const { experience, experienceNeeded, staminaMs, staminaDraining } = message;
  if ([experience, experienceNeeded, staminaMs].every(isFiniteNumber))
    state.progress = {
      experience: experience as number,
      experienceNeeded: experienceNeeded as number,
      staminaMs: staminaMs as number,
      isStaminaDraining: staminaDraining === true,
    };
});
