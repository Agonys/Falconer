/**
 * The zoom of minimal mode's Map as each character left it: the side of a drawn tile in CSS
 * pixels, by character name (a character's id in the window is only its slot's).
 */
export type MapZooms = Record<string, number>;

export interface MapZoom {
  characterName: string;
  cellSize: number;
}

function isCellSize(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isMapZoom(value: unknown): value is MapZoom {
  const { characterName, cellSize } = Object(value) as Record<string, unknown>;

  return typeof characterName === 'string' && characterName !== '' && isCellSize(cellSize);
}

export function isMapZooms(value: unknown): value is MapZooms {
  if (typeof value !== 'object' || value === null) return false;

  return Object.values(value).every(isCellSize);
}

/** Entries that are wrong are dropped. */
export function sanitizeMapZooms(stored: unknown): MapZooms {
  return Object.fromEntries(
    Object.entries(Object(stored) as Record<string, unknown>).filter(
      (entry): entry is [string, number] => isCellSize(entry[1]),
    ),
  );
}
