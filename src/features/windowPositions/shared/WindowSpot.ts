/**
 * Classes of the game windows whose spot we remember: those the game doesn't save, and the
 * inventory, which it saves in pixels that don't fit another view size (src/features/windowPositions/README.md).
 */
export const REMEMBERED_WINDOWS = [
  'inventory-window',
  'party-window',
  'blessings-window',
  'quick-sell-window',
  'hunt-report-window',
  'minimap-window',
  'report-window',
  'alerts-window',
  'imbuement-window',
  'trade-session-window',
] as const;

export type RememberedWindow = (typeof REMEMBERED_WINDOWS)[number];

/** How far a window is from the nearer edge of the map, on one axis. */
export interface EdgeOffset {
  edge: 'start' | 'end';
  offsetPx: number;
}

export interface WindowSpot {
  x: EdgeOffset;
  y: EdgeOffset;
}

/** window-spots.json in the data folder: one arrangement for every game view. */
export type WindowSpots = Partial<Record<RememberedWindow, WindowSpot>>;

export function isRememberedWindow(value: unknown): value is RememberedWindow {
  return REMEMBERED_WINDOWS.some((name) => name === value);
}
