import { placeTooltip } from '@renderer/components/itemTooltip/placeTooltip';
import { describe, expect, it } from 'vitest';

describe('placeTooltip', () => {
  const pane = { top: 0, left: 100, right: 500, bottom: 400 };
  const size = { width: 200, height: 100 };

  it('goes under, or above near the bottom, and stays within the pane', () => {
    const top = { top: 10, left: 100, right: 140, bottom: 50 };
    const bottom = { top: 340, left: 460, right: 500, bottom: 380 };

    expect(placeTooltip(top, size, pane)).toEqual({ top: 56, left: 100 });
    expect(placeTooltip(bottom, size, pane)).toEqual({ top: 234, left: 300 });
  });
});
