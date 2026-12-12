import {
  DEFAULT_TOP_BAR,
  isTopBarSettings,
  sanitizeTopBarSettings,
} from '@shared/settings/topBarItems';
import { describe, expect, it } from 'vitest';

describe('isTopBarSettings', () => {
  it('accepts a choice for every item', () => {
    expect(isTopBarSettings(DEFAULT_TOP_BAR)).toBe(true);
  });

  it.each([
    { case: 'a missing item', value: { ...DEFAULT_TOP_BAR, ranking: undefined } },
    { case: 'an item that is not a boolean', value: { ...DEFAULT_TOP_BAR, logo: 1 } },
    { case: 'no object', value: null },
  ])('refuses $case', ({ value }) => {
    expect(isTopBarSettings(value)).toBe(false);
  });
});

describe('sanitizeTopBarSettings', () => {
  it('keeps valid choices and gives the others their default', () => {
    expect(sanitizeTopBarSettings({ logo: true, store: 'no', auction: false })).toEqual({
      ...DEFAULT_TOP_BAR,
      logo: true,
      auction: false,
    });
  });

  it('gives the defaults when nothing is stored', () => {
    expect(sanitizeTopBarSettings(undefined)).toEqual(DEFAULT_TOP_BAR);
  });
});
