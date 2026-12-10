import { healthColor } from '@renderer/game/healthColor';
import { describe, expect, it } from 'vitest';

// Thresholds from the game client: a step starts just above its number.
describe('healthColor', () => {
  it.each([
    { percent: 100, step: 'full' },
    { percent: 93, step: 'full' },
    { percent: 92, step: 'high' },
    { percent: 61, step: 'high' },
    { percent: 60, step: 'half' },
    { percent: 31, step: 'half' },
    { percent: 30, step: 'low' },
    { percent: 9, step: 'low' },
    { percent: 8, step: 'critical' },
    { percent: 4, step: 'critical' },
    { percent: 3, step: 'dying' },
    { percent: 0, step: 'dying' },
  ])('$percent percent is $step', ({ percent, step }) => {
    expect(healthColor(percent)).toBe(`var(--color-health-${step})`);
  });
});
