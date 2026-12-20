import type { GridItemHTMLElement, GridStack } from 'gridstack';
import type { Arrangement } from './arrangeWindows';

/** How far apart windows wait to be placed: further than any window is high. */
const PARKED_ROWS = 1000;

export interface PlaceWindowsOptions {
  /** By id, in the elements the grid holds. */
  elements: Map<string, GridItemHTMLElement>;
  /** Sorted from the top (arrangeWindows.ts). */
  arranged: Arrangement[];
  /** The ids the player's saved layout knows; absent without one. */
  saved?: Record<string, unknown>;
  minRows: number;
  /** The rows of a window the player gave no limit. */
  noLimitRows: number;
}

type Grid = Pick<GridStack, 'engine' | 'update' | 'batchUpdate' | 'resizeToContent'>;

/**
 * Puts the windows where the arrangement says. A grid that has just been built holds them narrow
 * and very high, so a window moved straight to its place would run into the others and push them
 * down for good: all wait far apart until each has its width and height, then take their places.
 * The player's layout is kept as it is; the default one is pulled up.
 */
export function placeWindows(grid: Grid, options: PlaceWindowsOptions): void {
  grid.engine.mode = 'float';
  // Each step in one batch: the grid then writes the page once, not after every window.
  parkWindows(grid, options);
  inBatch(grid, () => {
    for (const element of listElements(options)) grid.resizeToContent(element);
  });

  if (!options.saved) {
    grid.engine.mode = 'top';
    return;
  }

  inBatch(grid, () => {
    restoreSaved(grid, options);
    placeUnsaved(grid, options);
  });
}

function inBatch(grid: Grid, change: () => void): void {
  grid.batchUpdate();
  change();
  grid.batchUpdate(false);
}

function listElements({ elements, arranged }: PlaceWindowsOptions): GridItemHTMLElement[] {
  return arranged.flatMap(({ id }) => elements.get(id) ?? []);
}

function parkWindows(grid: Grid, options: PlaceWindowsOptions): void {
  const { elements, arranged, minRows: minH, noLimitRows } = options;

  inBatch(grid, () => {
    arranged.forEach(({ id, x, w, h, minW }, index) => {
      const element = elements.get(id);
      if (!element) return;

      const height = h === undefined ? {} : { h };
      const sizeToContent = h ?? noLimitRows;
      const y = (index + 1) * PARKED_ROWS;
      grid.update(element, { x, y, w, minW, minH, sizeToContent, ...height });
    });
  });
}

/** From the bottom up: one higher than it was saved pushes the one below, never swaps with it. */
function restoreSaved(grid: Grid, { elements, arranged, saved }: PlaceWindowsOptions): void {
  for (const { id, x, y } of [...arranged].reverse()) {
    const element = elements.get(id);
    if (element && saved?.[id]) grid.update(element, { x, y });
  }
}

/** A window the saved layout doesn't know (closed until now) takes the first free spot. */
function placeUnsaved(grid: Grid, { elements, arranged, saved }: PlaceWindowsOptions): void {
  for (const { id } of arranged) {
    const element = elements.get(id);
    const node = element?.gridstackNode;
    if (!element || !node || saved?.[id]) continue;

    const spot = { x: 0, y: 0, w: node.w, h: node.h };
    const others = grid.engine.nodes.filter((other) => other !== node);
    grid.engine.findEmptyPosition(spot, others);
    grid.update(element, { x: spot.x, y: spot.y });
  }
}
