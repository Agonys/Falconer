import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
import { showMonsterEntry } from './showMonsterEntry';

/**
 * The click that opens a monster's Bestiary entry; null: it has none, so nothing to click. Until the
 * Cyclopedia comes, any monster with an id may have one.
 */
export function monsterEntryOpener(
  characterId: string,
  slotId: string,
  monsterId: string | null,
): (() => void) | null {
  if (!monsterId || (cyclopedia.all && !cyclopedia.all.monsters[monsterId])) return null;

  return () => showMonsterEntry(characterId, slotId, monsterId);
}
