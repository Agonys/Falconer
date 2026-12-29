import { type HuntMode, huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';

/** A list of the character alone is no party, as the game's party rules count it. */
const PARTY_MIN_MEMBERS = 2;

/** The records the analysis shows: the player's click, else where the character is now. */
export function readHuntMode(characterId: string): HuntMode {
  const chosen = huntAnalyses.get(characterId).mode;
  if (chosen) return chosen;

  const slot = workspace.slots.find(({ character }) => character?.id === characterId);
  const memberCount = slot ? (workspace.inGame[slot.id]?.party?.length ?? 0) : 0;

  return memberCount >= PARTY_MIN_MEMBERS ? 'party' : 'solo';
}
