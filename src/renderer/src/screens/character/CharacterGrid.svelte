<script lang="ts">
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { WindowPlace } from '@shared/workspace/CharacterLayouts';
  import { type GridItemHTMLElement, GridStack, type GridStackNode } from 'gridstack';
  import 'gridstack/dist/gridstack.min.css';
  import { untrack } from 'svelte';
  import { type Arrangement, arrangeWindows, countColumns } from './arrangeWindows';
  import CharacterWindow from './CharacterWindow.svelte';
  import type { CharacterWindowDefinition } from './characterWindows';
  import GridLines from './GridLines.svelte';
  import { holdCursor, releaseCursor, resizeCursorOf } from './heldCursor';

  interface Props {
    character: Character;
    windows: CharacterWindowDefinition[];
  }

  let { character, windows }: Props = $props();

  /** A row's height until the pane's width is known; then a column's, so the cells are square. */
  const INITIAL_ROW_PX = 25;
  /** Around each window; neighbours are twice this apart. */
  const GAP_PX = 4;
  /**
   * A window is as high as its content up to this many rows: any number (not `true`) lets the
   * player drag it lower, which becomes its limit, past which it scrolls.
   */
  const NO_LIMIT_ROWS = 10_000;
  /** Lower, and there's a title bar with nothing under it. */
  const MIN_HEIGHT_PX = 80;

  let grid = $state.raw<GridStack>();
  let widthPx = $state(0);
  /**
   * A window is being dragged or resized: nothing is re-arranged under it. The grid growing can
   * bring a scrollbar, and with it a new width.
   */
  let isMoving = $state(false);
  const columns = $derived(countColumns(widthPx));
  /** A grid square's side: what windows snap to, both ways. */
  const cellPx = $derived(widthPx / columns);
  const saved = $derived(workspace.characterLayouts[columns]);
  /** The windows on the grid, by id. */
  const items = new Map<string, HTMLElement>();
  let itemsRevision = $state(0);
  /** The resized window's rows when the player took hold of it, and its limit. */
  let resizeStart: { rows?: number; limit?: boolean | number } = {};

  function readPlace(node: GridStackNode): WindowPlace {
    const { x = 0, y = 0, w = 1, sizeToContent } = node;
    const isLimited = typeof sizeToContent === 'number' && sizeToContent < NO_LIMIT_ROWS;

    return isLimited ? { x, y, w, h: sizeToContent } : { x, y, w };
  }

  /** After a drag or a resize; a closed window keeps the place it had. */
  function save(current: GridStack): void {
    const places = current.engine.nodes.map((node) => [node.id, readPlace(node)] as const);
    workspace.saveCharacterLayout(current.getColumn(), Object.fromEntries(places));
  }

  function createGrid(element: HTMLElement) {
    const created = GridStack.init(
      {
        auto: false,
        cellHeight: INITIAL_ROW_PX,
        margin: GAP_PX,
        mode: 'top',
        animate: false,
        handle: '[data-window-handle]',
        resizable: { handles: 'e,se,s,sw,w' },
        // Always there, unseen until pointed at (app.css), so their bar can fade both ways.
        alwaysShowResizeHandle: true,
      },
      element,
    );
    if (!created) return;

    const nodeOf = (item: unknown) => (item as GridItemHTMLElement).gridstackNode;
    /** The grid finishes its own moves after its stop event. */
    const settle = (then?: () => void) =>
      requestAnimationFrame(() => {
        then?.();
        save(created);
        releaseCursor();
        isMoving = false;
      });
    /** Of the handle last pressed: the grid's events don't say which side is held. */
    let resizeCursor = 'ew-resize';
    const readHandle = (event: MouseEvent) => {
      resizeCursor = resizeCursorOf(event.target as Element) ?? resizeCursor;
    };
    element.addEventListener('mousedown', readHandle, true);
    created.on('dragstart', () => {
      // Nothing moves up while a window is held: it goes where it is put.
      created.engine.mode = 'float';
      holdCursor('move');
      isMoving = true;
    });
    created.on('dragstop', () => settle());
    created.on('resizestart', (_event, item) => {
      created.engine.mode = 'float';
      holdCursor(resizeCursor);
      isMoving = true;
      const node = nodeOf(item);
      resizeStart = { rows: node?.h, limit: node?.sizeToContent };
    });
    created.on('resizestop', (_event, item) => {
      const node = nodeOf(item);
      const rows = node?.h;
      // Only a changed height is a new limit: a changed width alone keeps the old one.
      settle(() => {
        if (node) node.sizeToContent = rows === resizeStart.rows ? resizeStart.limit : rows;
        created.resizeToContent(item as GridItemHTMLElement);
      });
    });
    const observer = new ResizeObserver(() => (widthPx = element.getBoundingClientRect().width));
    observer.observe(element);
    grid = created;

    return () => {
      observer.disconnect();
      element.removeEventListener('mousedown', readHandle, true);
      releaseCursor();
      grid = undefined;
      created.destroy(false);
    };
  }

  function joinGrid(id: string) {
    return (element: HTMLElement) => {
      const current = grid;
      if (!current) return;

      // Its own height, also while the window is lower than it.
      const content = element.querySelector('[data-window-content]') as HTMLElement;
      // Content that comes later (an inventory) makes its window higher.
      const observer = new ResizeObserver(() => {
        const node = (element as GridItemHTMLElement).gridstackNode;
        if (node?.sizeToContent) current.resizeToContent(element);
      });
      untrack(() => {
        current.makeWidget(element, {
          id,
          sizeToContent: NO_LIMIT_ROWS,
          // Not the window: it fills its place.
          resizeToContentParent: '[data-window-scroll]',
        });
        items.set(id, element);
        itemsRevision += 1;
      });
      observer.observe(content);

      return () => {
        observer.disconnect();
        items.delete(id);
        // A destroyed grid has nothing to take the window out of.
        if (current.engine) current.removeWidget(element, false, false);
        untrack(() => (itemsRevision += 1));
      };
    };
  }

  /** A window the saved layout doesn't know (closed until now) takes the first free spot. */
  function placeUnsaved(
    current: GridStack,
    arranged: Arrangement[],
    places: Record<string, WindowPlace>,
  ): void {
    for (const { id } of arranged) {
      const element = items.get(id) as GridItemHTMLElement | undefined;
      const node = element?.gridstackNode;
      if (!element || !node || places[id]) continue;

      const spot = { x: 0, y: 0, w: node.w, h: node.h };
      const others = current.engine.nodes.filter((other) => other !== node);
      current.engine.findEmptyPosition(spot, others);
      current.update(element, { x: spot.x, y: spot.y });
    }
  }

  // Also after a saved layout changes, so a second pane follows the first.
  $effect(() => {
    const current = grid;
    if (!current || isMoving || widthPx === 0 || itemsRevision === 0) return;

    const arranged = arrangeWindows(windows, widthPx, saved);
    untrack(() => {
      // The default arrangement is pulled up; the player's stays where it was put.
      current.engine.mode = saved ? 'float' : 'top';
      if (current.getColumn() !== columns) current.column(columns, 'none');
      current.cellHeight(cellPx);
      const minH = Math.ceil(MIN_HEIGHT_PX / cellPx);
      current.batchUpdate();
      for (const { id, x, y, w, h, minW } of arranged) {
        const element = items.get(id);
        if (!element) continue;

        const height = h === undefined ? {} : { h };
        const sizeToContent = h ?? NO_LIMIT_ROWS;
        current.update(element, { x, y, w, minW, minH, sizeToContent, ...height });
      }
      current.batchUpdate(false);
      for (const { id } of arranged) {
        const element = items.get(id);
        if (element) current.resizeToContent(element);
      }
      if (saved) placeUnsaved(current, arranged, saved);
    });
  });
</script>

<button
  type="button"
  class="flex-none self-end rounded-md border border-line px-2 py-0.5 text-xs text-ink-muted enabled:hover:border-focus disabled:opacity-40"
  disabled={!saved}
  onclick={() => workspace.resetCharacterLayout(columns)}
>
  Reset layout
</button>

<!-- The negative margin lines the outer windows up with the buttons above. -->
<!-- Down to the pane's bottom at least, so the whole screen takes a window. -->
<div class="relative -mx-1 flex flex-[1_0_auto] flex-col">
  {#if isMoving && widthPx > 0}
    <GridLines {cellPx} />
  {/if}
  <div class="grid-stack flex-[1_0_auto]" {@attach createGrid}>
  {#each windows as { id, label, body: Body, actions: Actions } (id)}
    <div class="grid-stack-item" {@attach joinGrid(id)}>
      <div class="grid-stack-item-content">
        <div data-window-body>
          <CharacterWindow title={label}>
            {#snippet actions()}
              {#if Actions}<Actions />{/if}
            {/snippet}
            <Body {character} />
          </CharacterWindow>
        </div>
      </div>
    </div>
  {/each}
  </div>
</div>
