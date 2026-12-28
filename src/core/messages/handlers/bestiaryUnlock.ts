import { defineHandler } from '@core/messages/defineHandler';
import type { SessionState } from '@core/session/SessionState';
import { speciesKey } from '@core/session/speciesKey';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

const UNLOCKED =
  'Bestiary stage {stage} unlocked for {monster} for {amount} gold. Your bestiary {bonus} bonus is now +{percent}%.';
const EXPERIENCE_UNLOCKED = UNLOCKED.replace('{bonus}', 'experience');
const DAMAGE_UNLOCKED = UNLOCKED.replace('{bonus}', 'damage');
/** The second line of the stage that gives boss loot. */
const BOSS_LOOT_ADDED =
  'Stage {stage} also adds +1% Boss Loot Bonus. Your bestiary Boss Loot Bonus is now +{percent}%.';
/**
 * The lines that may refuse an unlock, from the game's translations; none is in the recordings.
 * The gold ones aren't the Bestiary's alone: the screen reads them only while a click waits.
 */
const REFUSALS = new Set([
  'Stage {stage} of {monster} still needs {kills} kills before it can be unlocked.',
  'You need {amount} gold.',
  'You need {amount} gold for that.',
  'You do not have that much gold.',
  'You do not have enough gold: {amount} gold needed.',
]);

function answer(state: SessionState, text: string, isRefusal: boolean): void {
  const count = (state.bestiaryUnlockAnswer?.count ?? 0) + 1;
  state.bestiaryUnlockAnswer = { text, isRefusal, count };
}

/** The stage and the gold paid; the game sends neither again until a kill or a loot. */
function applyUnlock(state: SessionState, params: Record<string, unknown>): boolean {
  const { stage, monster, amount } = params;
  if (!isFiniteNumber(stage) || !isString(monster) || !isFiniteNumber(amount)) return false;

  const species = speciesKey(monster);
  if (!species) return false;

  // `stages` counts those unlocked past the first, which only kills complete.
  state.bestiaryStages = { ...state.bestiaryStages, [species]: stage - 1 };
  if (state.gold !== null) state.gold = Math.max(0, state.gold - amount);

  return true;
}

/** The game answers `bestiary-unlock` only with a line of text. */
export const bestiaryUnlock = defineHandler('system-message', (message, state) => {
  const { text, template, params } = message;
  if (!isString(text)) return false;

  const key = isString(template) ? template : text;
  if (REFUSALS.has(key)) {
    answer(state, text, true);
    return;
  }
  if (!isRecord(params)) return;

  const { percent } = params;
  const bonuses = state.bestiaryProgress;
  if (key === BOSS_LOOT_ADDED && bonuses && isFiniteNumber(percent)) {
    state.bestiaryProgress = { ...bonuses, bossLootPercent: percent };
  }
  if (key !== EXPERIENCE_UNLOCKED && key !== DAMAGE_UNLOCKED) return;

  if (!applyUnlock(state, params)) return;
  if (state.bestiaryProgress && isFiniteNumber(percent)) {
    const bonus = key === DAMAGE_UNLOCKED ? 'damagePercent' : 'experiencePercent';
    state.bestiaryProgress = { ...state.bestiaryProgress, [bonus]: percent };
  }
  answer(state, text, false);
});
