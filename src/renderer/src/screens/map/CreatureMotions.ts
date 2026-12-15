import type { MapCreature } from '@shared/views/SlotMap';

/** A step with no duration known still glides, this long. */
const DEFAULT_STEP_MS = 150;
const MIN_STEP_MS = 60;
const MAX_STEP_MS = 600;
/** Further than this in one update (stairs, teleports, catching up after a lag): a jump. */
const MAX_GLIDE_TILES = 2;

interface Motion {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  z: number;
  startedAt: number;
  durationMs: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Where each creature is drawn, glided on the window's own clock: from wherever it is drawn
 * when a new tile comes, to that tile, over the step's duration. The creatures come in batches
 * and a little late, so their steps can't be timed from when the server sent them.
 */
export class CreatureMotions {
  private readonly motions = new Map<number, Motion>();

  /** The creatures as they are now: a new tile starts a glide there. */
  update(creatures: MapCreature[], now: number): void {
    const present = new Set<number>();
    for (const creature of creatures) {
      present.add(creature.id);
      const motion = this.motions.get(creature.id);
      if (
        motion &&
        motion.toX === creature.x &&
        motion.toY === creature.y &&
        motion.z === creature.z
      )
        continue;

      const drawn = motion ? this.position(motion, now) : null;
      const isGlide =
        drawn !== null &&
        motion?.z === creature.z &&
        Math.abs(creature.x - drawn.x) <= MAX_GLIDE_TILES &&
        Math.abs(creature.y - drawn.y) <= MAX_GLIDE_TILES;
      const stepMs = creature.moveMs > 0 ? creature.moveMs : DEFAULT_STEP_MS;
      this.motions.set(creature.id, {
        fromX: isGlide ? drawn.x : creature.x,
        fromY: isGlide ? drawn.y : creature.y,
        toX: creature.x,
        toY: creature.y,
        z: creature.z,
        startedAt: now,
        durationMs: isGlide ? Math.min(MAX_STEP_MS, Math.max(MIN_STEP_MS, stepMs)) : 0,
      });
    }
    for (const id of this.motions.keys()) {
      if (!present.has(id)) this.motions.delete(id);
    }
  }

  /** Where the creature is drawn at `now`, in tiles (fractions while gliding). */
  positionOf(creature: MapCreature, now: number): Point {
    const motion = this.motions.get(creature.id);

    return motion ? this.position(motion, now) : { x: creature.x, y: creature.y };
  }

  /** Whether anyone is still gliding at `now`: worth another frame. */
  isMoving(now: number): boolean {
    for (const motion of this.motions.values()) {
      if (now < motion.startedAt + motion.durationMs) return true;
    }
    return false;
  }

  private position(motion: Motion, now: number): Point {
    const progress =
      motion.durationMs > 0 ? Math.min(1, (now - motion.startedAt) / motion.durationMs) : 1;

    return {
      x: motion.fromX + (motion.toX - motion.fromX) * progress,
      y: motion.fromY + (motion.toY - motion.fromY) * progress,
    };
  }
}
