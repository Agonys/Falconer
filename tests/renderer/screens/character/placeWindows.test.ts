import type { Arrangement } from '@renderer/screens/character/arrangeWindows';
import { placeWindows } from '@renderer/screens/character/placeWindows';
import type { GridItemHTMLElement, GridStack, GridStackNode } from 'gridstack';
import { GridStackEngine } from 'gridstack/dist/gridstack-engine';
import { describe, expect, it } from 'vitest';

/**
 * A grid just built, as when the screen is shown again: every window narrow and very high until
 * it is measured at its width. `rows` is what each measures then.
 */
function buildGrid(rows: Record<string, number>) {
  const engine = new GridStackEngine({ column: 48, mode: 'float' });
  const elements = new Map<string, GridItemHTMLElement>();
  Object.keys(rows).forEach((id, index) => {
    const gridstackNode = engine.addNode({ id, x: index, y: 0, w: 1, h: 90 });
    elements.set(id, { gridstackNode } as GridItemHTMLElement);
  });
  const nodeOf = (element: unknown) =>
    (element as GridItemHTMLElement).gridstackNode as GridStackNode;
  const grid = {
    engine,
    batchUpdate: (flag = true) => engine.batchUpdate(flag),
    update: (element: unknown, options: GridStackNode) => {
      const node = nodeOf(element);
      engine.moveNode(node, options);
      // As the grid's own update does.
      delete (node as { _orig?: unknown })._orig;
    },
    resizeToContent: (element: unknown) => {
      const node = nodeOf(element);
      engine.moveNode(node, { h: rows[node.id as string] });
    },
  } as unknown as GridStack;
  const places = () => Object.fromEntries(engine.nodes.map((node) => [node.id, [node.x, node.y]]));

  return { grid, elements, places };
}

const ROWS = { overview: 8, equipment: 24, prey: 5 };
const OPTIONS = { minRows: 4, noLimitRows: 10_000 };
const place = (id: string, x: number, y: number): Arrangement => ({ id, x, y, w: 16, minW: 8 });

describe('placeWindows', () => {
  it('brings the player’s layout back, space between the windows and all', () => {
    const arranged = [place('overview', 3, 2), place('prey', 14, 17), place('equipment', 16, 22)];
    const saved = { overview: {}, prey: {}, equipment: {} };
    const { grid, elements, places } = buildGrid(ROWS);

    for (let shown = 0; shown < 3; shown += 1) {
      placeWindows(grid, { ...OPTIONS, elements, arranged, saved });

      expect(places()).toEqual({ overview: [3, 2], prey: [14, 17], equipment: [16, 22] });
    }
  });

  it('pushes down, without swapping, what a now higher window reaches', () => {
    const arranged = [place('overview', 0, 0), place('prey', 0, 6)];
    const { grid, elements, places } = buildGrid({ overview: 8, prey: 5 });

    placeWindows(grid, { ...OPTIONS, elements, arranged, saved: { overview: {}, prey: {} } });

    expect(places()).toEqual({ overview: [0, 0], prey: [0, 8] });
  });

  it('gives a window the layout doesn’t know the first free spot', () => {
    const arranged = [place('overview', 0, 0), place('prey', 0, 1000)];
    const { grid, elements, places } = buildGrid({ overview: 8, prey: 5 });

    placeWindows(grid, { ...OPTIONS, elements, arranged, saved: { overview: {} } });

    expect(places()).toEqual({ overview: [0, 0], prey: [16, 0] });
  });

  it('pulls the default arrangement up', () => {
    const arranged = [place('overview', 0, 0), place('prey', 0, 1000)];
    const { grid, elements, places } = buildGrid({ overview: 8, prey: 5 });

    placeWindows(grid, { ...OPTIONS, elements, arranged });

    expect(places()).toEqual({ overview: [0, 0], prey: [0, 8] });
  });
});
