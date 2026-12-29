import { isWorkspacePreferences } from '@main/stores/isWorkspacePreferences';
import { DEFAULT_WORKSPACE_PREFERENCES } from '@shared/workspace/WorkspacePreferences';
import { describe, expect, it } from 'vitest';

/** Each refused value is this with one field changed. */
const VALID = {
  ...DEFAULT_WORKSPACE_PREFERENCES,
  tileOrder: ['slot-2', 'slot-1', 'slot-4', 'slot-3'],
};

describe('isWorkspacePreferences', () => {
  it('accepts complete, valid preferences', () => {
    expect(isWorkspacePreferences(VALID)).toBe(true);
  });

  it.each([
    { case: 'an unknown layout', value: { ...VALID, layoutId: 'three-panes' } },
    { case: 'a missing field', value: { ...VALID, trackedMonsters: undefined } },
    { case: 'a field of the wrong type', value: { ...VALID, isRailCollapsed: 'yes' } },
    {
      case: 'a tile order missing a slot',
      value: { ...VALID, tileOrder: ['slot-1', 'slot-1', 'slot-2', 'slot-3'] },
    },
    {
      case: 'a tile order with an unknown slot',
      value: { ...VALID, tileOrder: ['slot-1', 'slot-2', 'slot-3', 'slot-5'] },
    },
    { case: 'null', value: null },
  ])('refuses $case', ({ value }) => {
    expect(isWorkspacePreferences(value)).toBe(false);
  });
});
