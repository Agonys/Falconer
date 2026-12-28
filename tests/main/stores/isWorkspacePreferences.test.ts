import { isWorkspacePreferences } from '@main/stores/isWorkspacePreferences';
import { describe, expect, it } from 'vitest';

const TILE_ORDER = ['slot-2', 'slot-1', 'slot-4', 'slot-3'];

describe('isWorkspacePreferences', () => {
  it('accepts complete, valid preferences', () => {
    expect(
      isWorkspacePreferences({
        layoutId: 'columns',
        isRailCollapsed: false,
        characterLayouts: {},
        isEquipmentSideBySide: false,
        notableRarity: 'rare',
        marketSpots: {},
        marketFavorites: {},
        trackedMonsters: {},
        staticLayoutCharacterIds: [],
        tileOrder: TILE_ORDER,
      }),
    ).toBe(true);
  });

  it.each([
    {
      case: 'an unknown layout',
      value: {
        layoutId: 'three-panes',
        isRailCollapsed: false,
        tileOrder: TILE_ORDER,
        characterLayouts: {},
        isEquipmentSideBySide: false,
        notableRarity: 'rare',
        marketSpots: {},
        marketFavorites: {},
        trackedMonsters: {},
        staticLayoutCharacterIds: [],
      },
    },
    { case: 'a missing field', value: { layoutId: 'grid', isRailCollapsed: false } },
    {
      case: 'a field of the wrong type',
      value: { layoutId: 'grid', isRailCollapsed: 'yes', tileOrder: TILE_ORDER },
    },
    {
      case: 'a tile order missing a slot',
      value: {
        layoutId: 'grid',
        isRailCollapsed: false,
        characterLayouts: {},
        isEquipmentSideBySide: false,
        notableRarity: 'rare',
        marketSpots: {},
        marketFavorites: {},
        trackedMonsters: {},
        staticLayoutCharacterIds: [],
        tileOrder: ['slot-1', 'slot-1', 'slot-2', 'slot-3'],
      },
    },
    {
      case: 'a tile order with an unknown slot',
      value: {
        layoutId: 'grid',
        isRailCollapsed: false,
        characterLayouts: {},
        isEquipmentSideBySide: false,
        notableRarity: 'rare',
        marketSpots: {},
        marketFavorites: {},
        trackedMonsters: {},
        staticLayoutCharacterIds: [],
        tileOrder: ['slot-1', 'slot-2', 'slot-3', 'slot-5'],
      },
    },
    { case: 'null', value: null },
  ])('refuses $case', ({ value }) => {
    expect(isWorkspacePreferences(value)).toBe(false);
  });
});
