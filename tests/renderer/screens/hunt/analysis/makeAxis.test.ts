import { makeAxis } from '@renderer/screens/hunt/analysis/makeAxis';
import { describe, expect, it } from 'vitest';

describe('makeAxis', () => {
  it('rounds the ends and steps around the values', () => {
    expect(makeAxis([120, 870], 4)).toEqual({
      min: 0,
      max: 1000,
      ticks: [0, 200, 400, 600, 800, 1000],
    });
  });

  it('spans losses, with a tick at zero', () => {
    expect(makeAxis([-30, 70], 5).ticks).toEqual([-40, -20, 0, 20, 40, 60, 80]);
  });

  it('gives a lone value, zero too, a span around it', () => {
    const lone = makeAxis([1000], 4);
    expect(lone.min).toBeLessThan(1000);
    expect(lone.max).toBeGreaterThan(1000);
    expect(makeAxis([0], 4).ticks).toContain(0);
  });
});
