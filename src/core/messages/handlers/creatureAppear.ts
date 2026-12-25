import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import { readOutfit } from './readOutfit';

/** Only the player's own creature for now: its name, level, vocation and look. */
export const creatureAppear = defineHandler('creature-appear', (message, state) => {
  const creature = message.creature;
  if (!isRecord(creature)) return false;
  if (state.playerId === null || creature.id !== state.playerId) return;

  const { name, level, vocation } = creature;
  if (isString(name)) state.player.name = name;
  if (isFiniteNumber(level)) state.player.level = level;
  if (isString(vocation)) state.player.vocation = vocation;
  const { outfitId, outfitColors, outfitAddons, mountId } = creature;
  state.outfit = readOutfit(outfitId, outfitColors, outfitAddons, mountId) ?? state.outfit;
});
