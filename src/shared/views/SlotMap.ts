/**
 * The Map screen's data, from our own socket (minimal mode): the same shapes as core's
 * `WorldMap` (src/core/map/WorldMap.ts), which the window can't import.
 */

/** A floor's cells: nothing there, walkable, blocked. */
export const MAP_CELL_NONE = 0;
export const MAP_CELL_WALKABLE = 1;
export const MAP_CELL_BLOCKED = 2;
/** Stairs, ladders, holes: yellow on the game's minimap. */
export const MAP_CELL_FLOOR_CHANGE = 3;

export interface MapFloor {
  z: number;
  minX: number;
  minY: number;
  width: number;
  height: number;
  /** One per tile, row by row from (minX, minY). */
  cells: Uint8Array;
}

export interface MapTerrain {
  terrainId: string;
  floors: MapFloor[];
}

export type MapCreatureRole = 'self' | 'party' | 'player' | 'monster' | 'other';

export interface MapCreature {
  id: number;
  role: MapCreatureRole;
  name: string;
  /** Players' only: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
  x: number;
  y: number;
  z: number;
  healthPercent: number;
  /** The boss of the fight going on. */
  isBoss: boolean;
  /** How long its last step to the next tile takes, in ms: the window glides it over that. */
  moveMs: number;
}

/** A slot's map as it is now; terrain null while none is known (no own socket in the game). */
export interface SlotMap {
  terrain: MapTerrain | null;
  creatures: MapCreature[];
}
