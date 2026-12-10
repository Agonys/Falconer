import { findNextTestVersion } from '@scripts/findNextTestVersion.mts';
import { describe, expect, it } from 'vitest';

describe('findNextTestVersion', () => {
  it('starts at test.1', () => {
    expect(findNextTestVersion('0.3.0', ['v0.2.0', 'v0.2.0-test.4'])).toBe('0.3.0-test.1');
  });

  it('follows the highest number, not the last in text order', () => {
    const tags = ['v0.3.0-test.9', 'v0.3.0-test.10', 'v0.3.0-test.2'];
    expect(findNextTestVersion('0.3.0', tags)).toBe('0.3.0-test.11');
  });
});
