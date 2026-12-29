import { findUpcomingVersion } from '@scripts/releaseBranch.mts';
import { describe, expect, it } from 'vitest';

describe('findUpcomingVersion', () => {
  it.each([
    ['main', '0.85.9'],
    ['release/0.86.0', '0.86.0'],
    ['release/next', '0.85.9'],
  ])('names a test build of %s after %s', (branch, version) => {
    expect(findUpcomingVersion(branch, '0.85.9')).toBe(version);
  });
});
