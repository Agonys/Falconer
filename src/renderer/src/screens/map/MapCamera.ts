import type { Point } from './CreatureMotions';

/**
 * What the middle of the map looks at: the player, until the map is dragged; then the spot it was
 * dragged to, until attached again.
 */
export class MapCamera {
  private detachedAt: Point | null = null;

  get isAttached(): boolean {
    return this.detachedAt === null;
  }

  /** The tile in the middle, given where the followed player is now. */
  centerOn(followed: Point): Point {
    return this.detachedAt ?? followed;
  }

  /**
   * Detaches: the map was dragged by this many CSS pixels since `from` was in the middle. The
   * ground goes with the mouse, so the middle moves the other way.
   */
  drag(from: Point, movedX: number, movedY: number, cellSize: number): void {
    this.detachedAt = { x: from.x - movedX / cellSize, y: from.y - movedY / cellSize };
  }

  /** Follows the player again. */
  attach(): void {
    this.detachedAt = null;
  }
}
