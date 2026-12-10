import { sanitizeWorkspacePreferences } from '@main/stores/sanitizeWorkspacePreferences';
import { DEFAULT_WORKSPACE_PREFERENCES } from '@shared/workspace/WorkspacePreferences';
import { describe, expect, it } from 'vitest';

describe('sanitizeWorkspacePreferences', () => {
  it('keeps stored values that are valid', () => {
    const stored = { layoutId: 'grid', isRailCollapsed: true };
    expect(sanitizeWorkspacePreferences(stored)).toEqual(stored);
  });

  it('replaces only the field that is wrong', () => {
    const stored = { layoutId: 'three-panes', isRailCollapsed: true };
    expect(sanitizeWorkspacePreferences(stored)).toEqual({
      layoutId: 'single',
      isRailCollapsed: true,
    });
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
