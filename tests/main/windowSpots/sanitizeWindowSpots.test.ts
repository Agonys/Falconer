import { sanitizeWindowSpots } from '@main/windowSpots/sanitizeWindowSpots';
import { describe, expect, it } from 'vitest';

const SPOT = { x: { edge: 'end', offsetPx: 12 }, y: { edge: 'start', offsetPx: 0 } };

describe('sanitizeWindowSpots', () => {
  it('keeps the valid spots of known windows and leaves out the rest', () => {
    const stored = {
      'party-window': SPOT,
      'minimap-window': { x: 0.5, y: 0.2 },
      'chat-window': SPOT,
    };

    expect(sanitizeWindowSpots(stored)).toEqual({ 'party-window': SPOT });
  });

  it('gives no spots for nothing stored', () => {
    expect(sanitizeWindowSpots(undefined)).toEqual({});
  });
});
