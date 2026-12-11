import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isString } from '@core/utils/validators';
import { readVitals } from './playerVitals';

export const playerStats = defineHandler('player-stats', (message, state) => {
  const { level, vocation } = message;
  if (isFiniteNumber(level)) state.player.level = level;
  if (isString(vocation)) state.player.vocation = vocation;
  readVitals(message, state);
});
