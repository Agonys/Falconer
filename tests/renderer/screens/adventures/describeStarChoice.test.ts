import { describeStarChoice } from '@renderer/screens/adventures/describeStarChoice';
import { describe, expect, it } from 'vitest';

describe('describeStarChoice', () => {
  it('says a star’s points and gold by the boss’s classification', () => {
    expect(describeStarChoice(2, 1)).toBe('★ 5 pts · 50k');
    expect(describeStarChoice(4, 3)).toBe('★★★ 15 pts · 750k');
    expect(describeStarChoice(9, 2)).toBe('★★ 10 pts · 55k');
  });
});
