import type { WindowPlace } from '@shared/workspace/CharacterLayouts';

/** The grid widths, in columns, and from how many pixels of pane each starts. */
const GRIDS = [
  { fromPx: 1600, columns: 72 },
  { fromPx: 1050, columns: 48 },
  { fromPx: 0, columns: 24 },
];
/** Keeps the windows' order in a default arrangement: the grid pulls each one up as far as fits. */
const ROW_SPACING = 1000;

export interface ArrangedWindow {
  id: string;
  /** The default arrangement's side-by-side group. */
  column: number;
  /** Narrower, and its text wraps or its cells overflow. */
  minWidthPx: number;
}

export interface Arrangement extends WindowPlace {
  id: string;
  minW: number;
}

export function countColumns(widthPx: number): number {
  return GRIDS.find(({ fromPx }) => widthPx >= fromPx)?.columns ?? 24;
}

/**
 * Where each window goes on a grid this wide: where the player put it, else in as many
 * side-by-side groups (three at most) as the widest minimum leaves room for. Sorted as the grid
 * should take them: from the top.
 */
export function arrangeWindows(
  windows: ArrangedWindow[],
  widthPx: number,
  saved: Record<string, WindowPlace> | undefined,
): Arrangement[] {
  const columns = countColumns(widthPx);
  const cellPx = widthPx / columns;
  const minCells = (window: ArrangedWindow) =>
    Math.min(columns, Math.ceil(window.minWidthPx / cellPx));
  const widest = Math.max(1, ...windows.map(minCells));
  const groups = Math.max(1, Math.min(3, Math.floor(columns / widest)));
  const groupWidth = Math.floor(columns / groups);

  return windows
    .map((window, index) => {
      const minW = minCells(window);
      const place = saved?.[window.id] ?? {
        x: (window.column % groups) * groupWidth,
        y: index * ROW_SPACING,
        w: groupWidth,
      };
      const w = Math.min(columns, Math.max(minW, place.w));

      return { ...place, id: window.id, w, x: Math.min(place.x, columns - w), minW };
    })
    .sort((first, second) => first.y - second.y || first.x - second.x);
}
