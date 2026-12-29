import { createTestWorkspace } from '@tests/renderer/support/createTestWorkspace';
import { describe, expect, it } from 'vitest';

const TILE_ORDER = ['slot-1', 'slot-2', 'slot-3', 'slot-4'];

describe('restore', () => {
  it('opens the remembered layout with its panes filled in tile order', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      layoutId: 'grid',
      isRailCollapsed: false,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [] as string[],
      tileOrder: TILE_ORDER,
    });
    expect(workspace.paneSlotIds).toEqual(['slot-1', 'slot-2', 'slot-3', 'slot-4']);
  });

  it('gives back the same preferences it was restored from', () => {
    const preferences = {
      layoutId: 'columns',
      isRailCollapsed: true,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [] as string[],
      tileOrder: ['slot-3', 'slot-1', 'slot-4', 'slot-2'],
    } as const;
    const workspace = createTestWorkspace('single');
    workspace.restore({ ...preferences, tileOrder: [...preferences.tileOrder] });
    expect(workspace.preferences).toEqual(preferences);
  });

  it('puts the tiles back in the remembered order, the panes following it', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      layoutId: 'grid',
      isRailCollapsed: false,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [] as string[],
      tileOrder: ['slot-4', 'slot-2', 'slot-1', 'slot-3'],
    });
    expect(workspace.slots.map((slot) => slot.id)).toEqual([
      'slot-4',
      'slot-2',
      'slot-1',
      'slot-3',
    ]);
    expect(workspace.paneSlotIds).toEqual(['slot-4', 'slot-2', 'slot-1', 'slot-3']);
  });

  it('focuses the first remembered tile', () => {
    const workspace = createTestWorkspace('single');
    workspace.restore({
      layoutId: 'columns',
      isRailCollapsed: false,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [] as string[],
      tileOrder: ['slot-3', 'slot-1', 'slot-4', 'slot-2'],
    });
    expect(workspace.focusedSlotId).toBe('slot-3');
    expect(workspace.paneSlotIds).toEqual(['slot-3', 'slot-1']);
  });

  it('remembers a tile drag', () => {
    const workspace = createTestWorkspace('grid');
    workspace.swapSlots('slot-1', 'slot-2');
    expect(workspace.preferences.tileOrder).toEqual(['slot-2', 'slot-1', 'slot-3', 'slot-4']);
  });
});
