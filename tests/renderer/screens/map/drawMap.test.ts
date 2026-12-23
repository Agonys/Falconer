import { drawMap } from '@renderer/screens/map/drawMap';
import { MAP_CELL_WALKABLE, type MapCreature, type MapFloor } from '@shared/views/SlotMap';
import { describe, expect, it, vi } from 'vitest';

const CELL_SIZE = 20;
const floor: MapFloor = {
  z: 7,
  minX: 0,
  minY: 0,
  width: 1,
  height: 1,
  cells: new Uint8Array([MAP_CELL_WALKABLE]),
};
const monster: MapCreature = {
  id: 1,
  role: 'monster',
  name: 'Rat',
  vocation: null,
  x: 0,
  y: 0,
  z: 7,
  healthPercent: 100,
  isBoss: false,
  moveMs: 0,
};

/** The widths of the rectangles filled in a frame with this creature. */
function filledWidths(creature: MapCreature): number[] {
  const fillRect = vi.fn();
  const noop = () => undefined;
  const context = new Proxy({ fillRect } as Record<string, unknown>, {
    get: (target, key: string) => target[key] ?? noop,
  }) as unknown as CanvasRenderingContext2D;
  const view = { centerX: 0, centerY: 0, cellSize: CELL_SIZE };
  drawMap(context, 100, 100, floor, [creature], view, ({ x, y }) => ({ x, y }));

  return fillRect.mock.calls.map(([, , width]) => width);
}

describe('drawMap', () => {
  it("draws the boss's health bar following its health, also while unhurt", () => {
    const fullWidth = CELL_SIZE * 1.2;

    expect(filledWidths({ ...monster, isBoss: true })).toContain(fullWidth);
    expect(filledWidths({ ...monster, isBoss: true, healthPercent: 50 })).toContain(fullWidth / 2);
    expect(filledWidths(monster)).not.toContain(fullWidth);
  });
});
