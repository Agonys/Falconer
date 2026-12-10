import { GAME_PAGE_VIEW_ID, getViewAfterModeSwitch } from '@renderer/definitions/views';
import { describe, expect, it } from 'vitest';

describe('getViewAfterModeSwitch', () => {
  it('keeps a view the new mode has', () => {
    expect(getViewAfterModeSwitch('drops', 'minimal')).toBe('drops');
  });

  it('lands on the first minimal screen when leaving the game page', () => {
    expect(getViewAfterModeSwitch(GAME_PAGE_VIEW_ID, 'minimal')).toBe('hunt');
  });

  it('lands on the game page when leaving a minimal screen', () => {
    expect(getViewAfterModeSwitch('market', 'regular')).toBe(GAME_PAGE_VIEW_ID);
  });
});
