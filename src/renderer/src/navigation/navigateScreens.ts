import { depotClicks } from '@renderer/screens/character/depot/depotClicks';
import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
import { ownViews } from '@renderer/stores/ownViews.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import type { Character } from '@renderer/types/character';
import { Logger } from '@renderer/utils/Logger';
import { screenHistory } from './ScreenHistory';
import { showScreenLocation } from './showScreenLocation';

/** Whether a popup of the screen was up: Back closes it, and goes nowhere. */
function closePopup(character: Character, slotId: string): boolean {
  const { id, viewId } = character;
  const showsDispatch = viewId === 'character' || viewId === 'map';
  if (showsDispatch && dispatchLoot.openCharacterId === id) {
    dispatchLoot.close();
    return true;
  }

  if (viewId === 'character' && ownViews.get(slotId, 'sheet')?.depot) {
    depotClicks.close(slotId);
    return true;
  }

  return false;
}

/** Back (-1) or Forward (1) on the focused pane, when it shows a minimal character. */
export function navigateScreens(direction: -1 | 1): void {
  if (workspace.insightViewId !== null) return;

  const { character, id: slotId } = workspace.focusedSlot;
  if (character?.mode !== 'minimal') return;

  // A popup is no step: Forward leaves it alone, Back only closes it.
  if (direction === -1 && closePopup(character, slotId)) return;

  const location = screenHistory.step(character.id, direction);
  if (!location) return;

  Logger.info(`${character.name}: ${direction === -1 ? 'back' : 'forward'}`, location);
  showScreenLocation(character.id, slotId, location);
}
