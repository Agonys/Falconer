import { sanitizeWorkspacePreferences } from '@main/stores/sanitizeWorkspacePreferences';
import { DEFAULT_WORKSPACE_PREFERENCES } from '@shared/workspace/WorkspacePreferences';
import { describe, expect, it } from 'vitest';

describe('sanitizeWorkspacePreferences', () => {
  it('keeps stored values that are valid', () => {
    const stored = {
      layoutId: 'grid',
      isRailCollapsed: true,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [],
      tileOrder: ['slot-3', 'slot-1', 'slot-4', 'slot-2'],
    };
    expect(sanitizeWorkspacePreferences(stored)).toEqual(stored);
  });

  it('replaces only the field that is wrong', () => {
    const stored = { layoutId: 'three-panes', isRailCollapsed: true, tileOrder: ['slot-1'] };
    expect(sanitizeWorkspacePreferences(stored)).toEqual({
      layoutId: 'single',
      isRailCollapsed: true,
      characterLayouts: {},
      isEquipmentSideBySide: false,
      notableRarity: 'rare',
      marketSpots: {},
      marketFavorites: {},
      trackedMonsters: {},
      staticLayoutCharacterIds: [],
      tileOrder: ['slot-1', 'slot-2', 'slot-3', 'slot-4'],
    });
  });

  it('gives the default tile order to a file saved before it was remembered', () => {
    const stored = { layoutId: 'grid', isRailCollapsed: false };
    expect(sanitizeWorkspacePreferences(stored).tileOrder).toEqual([
      'slot-1',
      'slot-2',
      'slot-3',
      'slot-4',
    ]);
  });

  it.each([
    { case: 'nothing', stored: undefined },
    { case: 'null', stored: null },
    { case: 'a string', stored: 'grid' },
    { case: 'a number', stored: 42 },
    { case: 'an array', stored: [] },
  ])('gives the defaults for $case', ({ stored }) => {
    expect(sanitizeWorkspacePreferences(stored)).toEqual(DEFAULT_WORKSPACE_PREFERENCES);
  });
});
