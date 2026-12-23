import {
  MAP_CELL_BLOCKED,
  MAP_CELL_FLOOR_CHANGE,
  MAP_CELL_NONE,
  type MapCreature,
  type MapCreatureRole,
  type MapFloor,
} from '@shared/views/SlotMap';
import { drawSkull } from './drawSkull';

/** The palette of the user's Chase Pathing Lab mock-up, dark theme. */
const COLORS = {
  void: '#0d1116',
  floor: '#181e26',
  gridline: '#212833',
  wall: '#586474',
  wallTop: '#7b8798',
  /** Stairs, ladders and holes: yellow, as on the game's minimap. */
  floorChange: '#facc15',
  floorChangeEdge: '#a16207',
  monster: '#ff5a46',
  player: '#8b96a4',
  self: '#ffffff',
  label: '#ffffff',
  healthBack: 'rgba(0, 0, 0, 0.55)',
  healthHigh: '#5fcf5f',
  healthLow: '#ff5a46',
};

/** A player's circle by vocation, as the mock-up's team: knight, paladin, sorcerer, druid. */
export const VOCATION_COLORS: Record<string, string> = {
  knight: '#4f97ff',
  paladin: '#5fcf5f',
  sorcerer: '#ff6fbd',
  druid: '#ad7bff',
};

export const MONSTER_COLOR = COLORS.monster;
export const FLOOR_CHANGE_COLOR = COLORS.floorChange;
export const FLOOR_CHANGE_EDGE_COLOR = COLORS.floorChangeEdge;
export const OTHER_PLAYER_COLOR = COLORS.player;

/** Drawn last, on top: the player above everyone. */
const ROLE_ORDER: MapCreatureRole[] = ['other', 'monster', 'player', 'party', 'self'];
/** Under this tile size the grid lines would be all there is. */
const MIN_GRID_CELL = 8;
const MIN_LABEL_CELL = 12;
const LOW_HEALTH_PERCENT = 30;
/** A wall's lit top edge, as a share of the tile. */
const WALL_TOP_SHARE = 0.24;
/** The boss's square and bar keep these sizes when zoomed far out, to stay readable. */
const MIN_BOSS_SIZE_PX = 10;
const MIN_BOSS_BAR_WIDTH_PX = 18;
const MIN_BOSS_BAR_HEIGHT_PX = 3;

export interface MapView {
  /** The tile in the middle of the canvas (fractions while the player is mid-step). */
  centerX: number;
  centerY: number;
  /** A tile's size in CSS pixels. */
  cellSize: number;
}

/** K, P, S or D on a player's circle. */
function vocationLetter(vocation: string | null): string {
  return vocation ? vocation[0].toUpperCase() : '';
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number,
): void {
  context.beginPath();
  context.roundRect(x, y, size, size, radius);
}

/** The boss's health above its square, shown even while unhurt. */
function drawBossHealthBar(
  context: CanvasRenderingContext2D,
  middleX: number,
  middleY: number,
  cellSize: number,
  healthPercent: number,
): void {
  const width = Math.max(MIN_BOSS_BAR_WIDTH_PX, cellSize * 1.2);
  const height = Math.max(MIN_BOSS_BAR_HEIGHT_PX, cellSize * 0.16);
  const x = middleX - width / 2;
  const y = middleY - Math.max(MIN_BOSS_SIZE_PX, cellSize * 0.68) / 2 - height - 2;
  context.fillStyle = COLORS.healthBack;
  context.fillRect(x - 1, y - 1, width + 2, height + 2);
  context.fillStyle = healthPercent > LOW_HEALTH_PERCENT ? COLORS.healthHigh : COLORS.healthLow;
  context.fillRect(x, y, (width * healthPercent) / 100, height);
}

/** One frame: the floor and its walls, then the creatures on it. Sizes are in CSS pixels. */
export function drawMap(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  floor: MapFloor | null,
  creatures: MapCreature[],
  { centerX, centerY, cellSize }: MapView,
  /** Where each creature is drawn now, in tiles (`CreatureMotions`). */
  positionOf: (creature: MapCreature) => { x: number; y: number },
): void {
  context.fillStyle = COLORS.void;
  context.fillRect(0, 0, width, height);
  if (!floor) return;

  // Where tile (x, y)'s top left corner is.
  const left = (x: number): number => width / 2 + (x - centerX - 0.5) * cellSize;
  const top = (y: number): number => height / 2 + (y - centerY - 0.5) * cellSize;
  const cellAt = (x: number, y: number): number => {
    const column = x - floor.minX;
    const row = y - floor.minY;
    if (column < 0 || row < 0 || column >= floor.width || row >= floor.height) return MAP_CELL_NONE;

    return floor.cells[row * floor.width + column];
  };

  // Only the tiles on the canvas.
  const firstX = Math.max(floor.minX, Math.floor(centerX - width / 2 / cellSize) - 1);
  const lastX = Math.min(
    floor.minX + floor.width - 1,
    Math.ceil(centerX + width / 2 / cellSize) + 1,
  );
  const firstY = Math.max(floor.minY, Math.floor(centerY - height / 2 / cellSize) - 1);
  const lastY = Math.min(
    floor.minY + floor.height - 1,
    Math.ceil(centerY + height / 2 / cellSize) + 1,
  );

  context.fillStyle = COLORS.floor;
  for (let y = firstY; y <= lastY; y += 1) {
    for (let x = firstX; x <= lastX; x += 1) {
      if (cellAt(x, y) !== MAP_CELL_NONE)
        context.fillRect(left(x), top(y), cellSize + 0.5, cellSize + 0.5);
    }
  }

  if (cellSize >= MIN_GRID_CELL) {
    context.strokeStyle = COLORS.gridline;
    context.lineWidth = 1;
    context.beginPath();
    for (let y = firstY; y <= lastY; y += 1) {
      for (let x = firstX; x <= lastX; x += 1) {
        if (cellAt(x, y) === MAP_CELL_NONE) continue;
        const tileX = Math.round(left(x)) + 0.5;
        const tileY = Math.round(top(y)) + 0.5;
        context.moveTo(tileX, tileY);
        context.lineTo(tileX + cellSize, tileY);
        context.moveTo(tileX, tileY);
        context.lineTo(tileX, tileY + cellSize);
      }
    }
    context.stroke();
  }

  // Walls and whatever else is in the way, lit on top where open ground is above them.
  for (let y = firstY; y <= lastY; y += 1) {
    for (let x = firstX; x <= lastX; x += 1) {
      if (cellAt(x, y) !== MAP_CELL_BLOCKED) continue;
      const tileX = left(x);
      const tileY = top(y);
      context.fillStyle = COLORS.wall;
      context.fillRect(tileX, tileY, cellSize + 0.5, cellSize + 0.5);
      if (cellAt(x, y - 1) !== MAP_CELL_BLOCKED) {
        context.fillStyle = COLORS.wallTop;
        context.fillRect(tileX, tileY, cellSize + 0.5, cellSize * WALL_TOP_SHARE);
      }
    }
  }

  // Where to go up or down: a yellow tile, as the game's minimap marks them.
  const inset = Math.max(1, cellSize * 0.08);
  for (let y = firstY; y <= lastY; y += 1) {
    for (let x = firstX; x <= lastX; x += 1) {
      if (cellAt(x, y) !== MAP_CELL_FLOOR_CHANGE) continue;
      context.fillStyle = COLORS.floorChangeEdge;
      context.fillRect(left(x), top(y), cellSize + 0.5, cellSize + 0.5);
      context.fillStyle = COLORS.floorChange;
      roundRect(
        context,
        left(x) + inset,
        top(y) + inset,
        cellSize - inset * 2,
        Math.max(1, cellSize * 0.12),
      );
      context.fill();
    }
  }

  const onFloor = creatures
    .filter(({ z }) => z === floor.z)
    .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
  const fontSize = Math.max(8, Math.round(cellSize * 0.42));
  context.font = `600 ${fontSize}px system-ui, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const creature of onFloor) {
    const { x, y } = positionOf(creature);
    const middleX = left(x) + cellSize / 2;
    const middleY = top(y) + cellSize / 2;

    if (creature.isBoss) {
      const size = Math.max(MIN_BOSS_SIZE_PX, cellSize * 0.68);
      context.fillStyle = COLORS.monster;
      roundRect(context, middleX - size / 2, middleY - size / 2, size, size * 0.2);
      context.fill();
      drawSkull(context, middleX, middleY, size * 0.85);
    } else if (creature.role === 'monster' || creature.role === 'other') {
      const size = cellSize * 0.68;
      context.fillStyle = creature.role === 'monster' ? COLORS.monster : COLORS.player;
      roundRect(context, middleX - size / 2, middleY - size / 2, size, cellSize * 0.14);
      context.fill();
    } else {
      const color =
        creature.role === 'player'
          ? COLORS.player
          : (VOCATION_COLORS[creature.vocation ?? ''] ?? COLORS.player);
      context.fillStyle = color;
      context.beginPath();
      context.arc(middleX, middleY, cellSize * 0.4, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = creature.role === 'self' ? COLORS.self : COLORS.floor;
      context.lineWidth = creature.role === 'self' ? Math.max(2, cellSize * 0.1) : 2;
      context.stroke();
      if (cellSize >= MIN_LABEL_CELL) {
        context.fillStyle = COLORS.label;
        context.fillText(vocationLetter(creature.vocation), middleX, middleY + 0.5);
      }
    }

    // A hurt creature's health along its bottom edge, once there is room for it.
    if (!creature.isBoss && creature.healthPercent < 100 && cellSize >= MIN_GRID_CELL) {
      const barWidth = cellSize * 0.7;
      const barX = middleX - barWidth / 2;
      const barY = middleY + cellSize * 0.4;
      context.fillStyle = COLORS.healthBack;
      context.fillRect(barX, barY, barWidth, 2);
      context.fillStyle =
        creature.healthPercent > LOW_HEALTH_PERCENT ? COLORS.healthHigh : COLORS.healthLow;
      context.fillRect(barX, barY, (barWidth * creature.healthPercent) / 100, 2);
    }
  }

  // Over every creature, so that nobody standing by covers it.
  for (const creature of onFloor.filter(({ isBoss }) => isBoss)) {
    const { x, y } = positionOf(creature);
    const middleX = left(x) + cellSize / 2;
    const middleY = top(y) + cellSize / 2;
    drawBossHealthBar(context, middleX, middleY, cellSize, creature.healthPercent);
  }
}
