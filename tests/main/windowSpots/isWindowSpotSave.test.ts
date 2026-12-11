import { isWindowSpotSave } from '@main/windowSpots/isWindowSpotSave';
import { describe, expect, it } from 'vitest';

const SPOT = { x: { edge: 'end', offsetPx: 12 }, y: { edge: 'start', offsetPx: 0 } };

describe('isWindowSpotSave', () => {
  it('accepts a known window with a valid spot', () => {
    expect(isWindowSpotSave({ name: 'party-window', spot: SPOT })).toBe(true);
  });

  it.each([
    { case: 'a window we don’t remember', value: { name: 'chat-window', spot: SPOT } },
    {
      case: 'an unknown edge',
      value: { name: 'party-window', spot: { ...SPOT, x: { edge: 'left', offsetPx: 12 } } },
    },
    {
      case: 'an offset that isn’t whole',
      value: { name: 'party-window', spot: { ...SPOT, y: { edge: 'start', offsetPx: 1.5 } } },
    },
    {
      case: 'an offset past any screen',
      value: { name: 'party-window', spot: { ...SPOT, y: { edge: 'start', offsetPx: 1e9 } } },
    },
    { case: 'no spot', value: { name: 'party-window' } },
  ])('refuses $case', ({ value }) => {
    expect(isWindowSpotSave(value)).toBe(false);
  });
});
