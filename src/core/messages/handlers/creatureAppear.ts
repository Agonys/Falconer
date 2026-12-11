import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** Only the player's own creature for now: its name, level and vocation. */
export const creatureAppear = defineHandler('creature-appear', (message, state) => {
  const creature = message.creature;
  if (!isRecord(creature) || state.playerId === null || creature.id !== state.playerId) return;

  const { name, level, vocation } = creature;
  if (isString(name)) state.player.name = name;
  if (isFiniteNumber(level)) state.player.level = level;
  if (isString(vocation)) state.player.vocation = vocation;
});
