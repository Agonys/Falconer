import { isWorkspacePreferences } from '@main/stores/isWorkspacePreferences';
import { describe, expect, it } from 'vitest';

describe('isWorkspacePreferences', () => {
  it('accepts complete, valid preferences', () => {
    expect(isWorkspacePreferences({ layoutId: 'columns', isRailCollapsed: false })).toBe(true);
  });

  it.each([
    { case: 'an unknown layout', value: { layoutId: 'three-panes', isRailCollapsed: false } },
    { case: 'a missing field', value: { layoutId: 'grid' } },
    { case: 'a field of the wrong type', value: { layoutId: 'grid', isRailCollapsed: 'yes' } },
    { case: 'null', value: null },
  ])('refuses $case', ({ value }) => {
    expect(isWorkspacePreferences(value)).toBe(false);
  });
});
