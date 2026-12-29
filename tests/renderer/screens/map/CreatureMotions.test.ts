import { CreatureMotions } from '@renderer/screens/map/CreatureMotions';
import type { MapCreature } from '@shared/views/SlotMap';
import { describe, expect, it } from 'vitest';

function creature(x: number, y: number, z = 7, moveMs = 200): MapCreature {
  return {
    id: 1,
    role: 'monster',
    name: 'Rat',
    vocation: null,
    x,
    y,
    z,
    healthPercent: 100,
    isBoss: false,
    moveMs,
  };
}

describe('CreatureMotions', () => {
  it('glides to a new tile over the step, on its own clock', () => {
    const motions = new CreatureMotions();
    motions.update([creature(10, 10)], 0);
    motions.update([creature(11, 10)], 1000);

    expect(motions.positionOf(creature(11, 10), 1100)).toEqual({ x: 10.5, y: 10 });
    expect(motions.isMoving(1100)).toBe(true);
    expect(motions.positionOf(creature(11, 10), 1300)).toEqual({ x: 11, y: 10 });
    expect(motions.isMoving(1300)).toBe(false);
  });

  it('starts the next step from where it is drawn, never jumping back', () => {
    const motions = new CreatureMotions();
    motions.update([creature(10, 10)], 0);
    motions.update([creature(11, 10)], 1000);
    motions.update([creature(12, 10)], 1100);

    expect(motions.positionOf(creature(12, 10), 1100)).toEqual({ x: 10.5, y: 10 });
    expect(motions.positionOf(creature(12, 10), 1200)).toEqual({ x: 11.25, y: 10 });
  });

  it('jumps on stairs and teleports', () => {
    const motions = new CreatureMotions();
    motions.update([creature(10, 10)], 0);
    motions.update([creature(11, 11, 6)], 1000);
    // One tile away, on another floor.
    expect(motions.positionOf(creature(11, 11, 6), 1000)).toEqual({ x: 11, y: 11 });
    expect(motions.isMoving(1000)).toBe(false);
    motions.update([creature(30, 11, 6)], 2000);

    expect(motions.positionOf(creature(30, 11, 6), 2000)).toEqual({ x: 30, y: 11 });
    expect(motions.isMoving(2000)).toBe(false);
  });
});
