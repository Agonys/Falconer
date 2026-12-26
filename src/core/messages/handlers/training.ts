import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isString } from '@core/utils/validators';

/**
 * Comes when training starts, as it goes, when it stops, and on entry while it goes on. Its skill
 * and time to the next level come together or not at all.
 */
export const trainingUpdate = defineHandler('training-update', (message, state) => {
  const { active, skill, etaMs } = message;
  if (typeof active !== 'boolean') return false;
  if (!active) {
    state.training = null;
    return;
  }

  const hasProgress = isString(skill) && isFiniteNumber(etaMs) && etaMs >= 0;
  const isExercise = message.exercise === true;
  state.training = hasProgress
    ? { skill, etaMs, isExercise }
    : { skill: null, etaMs: null, isExercise };
});
