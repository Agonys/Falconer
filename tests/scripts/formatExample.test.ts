import { countLeaves, formatExample } from '@scripts/formatExample.mts';
import { describe, expect, it } from 'vitest';

describe('formatExample', () => {
  it('shows the first 3 items of a list and how many more', () => {
    expect(formatExample({ slots: [1, 2, 3, 4, 5] })).toBe('{ slots: [1, 2, 3, /* …2 more */] }');
  });

  it('shows the first 3 entries of an object keyed by numbers', () => {
    expect(formatExample({ 1: 'a', 2: 'b', 3: 'c', 4: 'd' })).toBe(
      '{ "1": "a", "2": "b", "3": "c", /* …1 more */ }',
    );
  });

  it('breaks long objects into lines', () => {
    const value = { stance: 'aggressive', movement: 'keep-distance', targetStrategy: 'nearest' };

    expect(formatExample(value)).toBe(
      '{\n  stance: "aggressive",\n  movement: "keep-distance",\n  targetStrategy: "nearest",\n}',
    );
  });
});

describe('countLeaves', () => {
  it('counts more for a message with more fields, and nothing for null', () => {
    expect(countLeaves({ itemId: 3033 })).toBeGreaterThan(countLeaves({ itemId: null }));
    expect(countLeaves({ a: 1, b: { c: 2 } })).toBeGreaterThan(countLeaves({ a: 1 }));
  });
});
