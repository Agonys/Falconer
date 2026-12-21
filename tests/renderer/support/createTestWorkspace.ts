import { Workspace } from '@renderer/stores/workspace.svelte';
import type { LayoutId } from '@shared/workspace/layoutIds';
import { buildCharacter } from './buildCharacter';
import { buildSlot } from './buildSlot';

/** The slot ids, in tile order, of the workspace createTestWorkspace makes. */
export const SLOT_IDS = ['slot-1', 'slot-2', 'slot-3', 'slot-4'] as const;

const NAMES = ['Aldric', 'Brynja', 'Corvin', 'Dagny'];

/**
 * Four slots, each with a character in game, so every test starts from the same known state:
 * tiles slot-1 to slot-4, characters character-1 to character-4, focus on slot-1.
 */
export function createTestWorkspace(layoutId: LayoutId = 'single'): Workspace {
  const slots = SLOT_IDS.map((slotId, index) =>
    buildSlot({
      id: slotId,
      character: buildCharacter({ id: `character-${index + 1}`, name: NAMES[index] }),
      rememberedName: NAMES[index],
      characterNames: [],
    }),
  );
  const workspace = new Workspace(slots);
  workspace.setLayout(layoutId);

  return workspace;
}
