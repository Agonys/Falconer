<script lang="ts">
  import { Arrangement } from '@renderer/stores/arrangement.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import type { OverlayPane } from '@shared/overlay/OverlayState';

  interface Props {
    panes: OverlayPane[];
  }

  let { panes }: Props = $props();

  const arrangement = new Arrangement();

  // The overlay covers exactly the panes' area, so its middle is the window's.
  let areaWidth = $state(window.innerWidth);
  let areaHeight = $state(window.innerHeight);

  /** The name goes in the pane's corner nearest the middle of the panes, as in Multiview. */
  function getCornerClasses({ x, y, width }: OverlayPane['bounds']): string[] {
    const isLeft = x + width / 2 < areaWidth / 2;
    const isTop = y < areaHeight / 2;

    return [isLeft ? 'justify-end' : 'justify-start', isTop ? 'items-end' : 'items-start'];
  }

  function handleDrop(event: DragEvent, slotId: string): void {
    event.preventDefault();

    const draggedSlotId = arrangement.draggedSlotId;
    if (draggedSlotId && arrangement.canDropOn(slotId, 'pane')) {
      const swap = { firstSlotId: draggedSlotId, secondSlotId: slotId };
      window.falconer
        .invoke('overlay:swap-panes', swap)
        .catch((error: unknown) => Logger.error('overlay: panes could not be swapped', swap, error));
    }

    arrangement.endDrag();
  }
</script>

<svelte:window bind:innerWidth={areaWidth} bind:innerHeight={areaHeight} />

<!-- Over each pane, game or not, and clear, as in Multiview: only the hovered pane gets a
     border, the dragged one dims and the drop target lights up. The game keeps running. -->
{#each panes as pane (pane.slotId)}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- biome-ignore lint/a11y/noStaticElementInteractions: Alt-dragging is a mouse shortcut: dragging the tiles does the same. -->
  <div
    class={[
      'absolute flex cursor-grab rounded-md border-2 p-2 transition-colors duration-100',
      ...getCornerClasses(pane.bounds),
      arrangement.dropTargetSlotId === pane.slotId
        ? 'border-focus bg-focus/10'
        : 'border-transparent hover:border-focus',
      arrangement.draggedSlotId === pane.slotId && 'bg-black/45',
    ]}
    style:left="{pane.bounds.x}px"
    style:top="{pane.bounds.y}px"
    style:width="{pane.bounds.width}px"
    style:height="{pane.bounds.height}px"
    draggable="true"
    ondragstart={(event) => {
      Logger.info('overlay: dragging the pane of', pane.slotId);
      arrangement.startDrag(pane.slotId, 'pane');
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    }}
    ondragover={(event) => {
      if (!arrangement.canDropOn(pane.slotId, 'pane')) return;

      event.preventDefault();
      arrangement.enter(pane.slotId, 'pane');
    }}
    ondragleave={() => arrangement.leave(pane.slotId)}
    ondrop={(event) => handleDrop(event, pane.slotId)}
    ondragend={() => arrangement.endDrag()}
  >
    <strong class="max-w-full truncate rounded-md border border-line-strong bg-surface-raised/90 px-2.5 py-1">
      {pane.name}
    </strong>
  </div>
{/each}
