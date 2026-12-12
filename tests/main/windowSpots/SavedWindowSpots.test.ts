import { SavedWindowSpots } from '@main/windowSpots/SavedWindowSpots';
import type { WindowSpot, WindowSpots } from '@shared/windowSpots/WindowSpot';
import { describe, expect, it, vi } from 'vitest';

const SPOT: WindowSpot = { x: { edge: 'end', offsetPx: 12 }, y: { edge: 'start', offsetPx: 0 } };
const OTHER_SPOT: WindowSpot = {
  x: { edge: 'start', offsetPx: 4 },
  y: { edge: 'end', offsetPx: 8 },
};

function createSpots(stored: WindowSpots = {}) {
  const file = { load: vi.fn(() => stored), save: vi.fn() };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const spots = new SavedWindowSpots(file, logger);
  const listener = vi.fn();
  spots.onChange(listener);

  return { spots, file, listener };
}

describe('SavedWindowSpots.save', () => {
  it('adds the window’s spot to the others, tells the listeners and saves', () => {
    const { spots, file, listener } = createSpots({ 'party-window': SPOT });
    spots.save({ name: 'minimap-window', spot: OTHER_SPOT });
    const expected = { 'party-window': SPOT, 'minimap-window': OTHER_SPOT };

    expect(listener).toHaveBeenCalledWith(expected);
    expect(file.save).toHaveBeenCalledWith(expected);
  });

  it('replaces the window’s earlier spot', () => {
    const { spots } = createSpots({ 'party-window': SPOT });
    spots.save({ name: 'party-window', spot: OTHER_SPOT });

    expect(spots.current).toEqual({ 'party-window': OTHER_SPOT });
  });
});
