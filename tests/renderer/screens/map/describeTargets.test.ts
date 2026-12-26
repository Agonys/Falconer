import { toTargetClick, toTargetValue } from '@renderer/screens/map/hunting/describeTargets';
import { describe, expect, it } from 'vitest';

const SETTINGS = {
  stance: 'balanced',
  movement: 'chase',
  keepDistance: 3,
  targetStrategy: 'follow-party-leader',
};

describe('the target dropdown', () => {
  it('shows following the leader as following them', () => {
    expect(toTargetValue(SETTINGS, 7)).toBe('follow-7');
    expect(toTargetValue(SETTINGS, null)).toBe('follow-party-leader');
  });

  it('turns a picked member into following them', () => {
    expect(toTargetClick('follow-7')).toEqual({
      kind: 'target',
      targetStrategy: 'follow-party-member',
      followPlayerId: 7,
    });
    expect(toTargetClick('boss')).toEqual({ kind: 'target', targetStrategy: 'boss' });
  });
});
