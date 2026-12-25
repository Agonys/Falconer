import { defineHandler } from '@core/messages/defineHandler';
import { readOutfit } from './readOutfit';

/** `creature-outfit`: someone's look changed; only the player's own is kept. */
export const creatureOutfit = defineHandler('creature-outfit', (message, state) => {
  if (state.playerId === null || message.id !== state.playerId) return;

  const { outfitId, colors, addons, mountId } = message;
  const outfit = readOutfit(outfitId, colors, addons, mountId);
  if (!outfit) return false;

  state.outfit = outfit;
});
