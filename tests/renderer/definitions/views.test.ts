import {
  GAME_PAGE_VIEW_ID,
  GAME_VIEWS,
  getViewAfterModeSwitch,
  INSIGHT_VIEWS,
} from '@renderer/definitions/views';
import { describe, expect, it } from 'vitest';

describe('views', () => {
  it('keeps Insight out of the Game group: no character ever shows it', () => {
    const gameIds = new Set(GAME_VIEWS.map((view) => view.id));

    expect(INSIGHT_VIEWS.filter((view) => gameIds.has(view.id))).toEqual([]);
  });
});

describe('getViewAfterModeSwitch', () => {
  it('keeps a view the new mode has', () => {
    expect(getViewAfterModeSwitch(GAME_PAGE_VIEW_ID, 'regular')).toBe(GAME_PAGE_VIEW_ID);
  });

  it('lands on the first minimal screen when leaving the game page', () => {
    expect(getViewAfterModeSwitch(GAME_PAGE_VIEW_ID, 'minimal')).toBe('character');
  });

  it('lands on the game page when leaving a minimal screen', () => {
    expect(getViewAfterModeSwitch('market', 'regular')).toBe(GAME_PAGE_VIEW_ID);
  });
});
