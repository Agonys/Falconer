import type { Point } from './CreatureMotions';

const MIN_CELL_SIZE = 3;
const MAX_CELL_SIZE = 40;
const DEFAULT_CELL_SIZE = 14;

/**
 * One character's view of the map: its zoom, and what the middle looks at. That is the player
 * while following; once the map is dragged, the spot it was dragged to, until following again.
 */
export class MapCamera {
  private detachedAt: Point | null = null;
  private terrainId: string | null = null;
  private tileSize = DEFAULT_CELL_SIZE;

  get isAttached(): boolean {
    return this.detachedAt === null;
  }

  /** The side of a drawn tile, in CSS pixels. */
  get cellSize(): number {
    return this.tileSize;
  }

  zoom(factor: number): void {
    this.useCellSize(this.tileSize * factor);
  }

  /** Zooms to this tile side, within the limits. */
  useCellSize(cellSize: number): void {
    this.tileSize = Math.min(MAX_CELL_SIZE, Math.max(MIN_CELL_SIZE, cellSize));
  }

  /** The terrain on screen. A spot dragged to means nothing on another one: follows there. */
  showTerrain(terrainId: string): void {
    if (this.terrainId !== null && this.terrainId !== terrainId) this.attach();
    this.terrainId = terrainId;
  }

  /** The tile in the middle, given where the followed player is now. */
  centerOn(followed: Point): Point {
    return this.detachedAt ?? followed;
  }

  /**
   * Detaches: the map was dragged by this many CSS pixels since `from` was in the middle. The
   * ground goes with the mouse, so the middle moves the other way.
   */
  drag(from: Point, movedX: number, movedY: number): void {
    this.detachedAt = { x: from.x - movedX / this.tileSize, y: from.y - movedY / this.tileSize };
  }

  /** Follows the player again. */
  attach(): void {
    this.detachedAt = null;
  }
}
