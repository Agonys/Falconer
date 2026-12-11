<script lang="ts">
  import { Arrangement } from '@renderer/stores/arrangement.svelte';
  import { log } from '@renderer/utils/log';
  import type { OverlayPane } from '@shared/overlay/OverlayState';

  interface Props {
    panes: OverlayPane[];
  }

  let { panes }: Props = $props();

  const arrangement = new Arrangement();

  function handleDrop(event: DragEvent, slotId: string): void {
    event.preventDefault();

    const draggedSlotId = arrangement.draggedSlotId;
    if (draggedSlotId && arrangement.canDropOn(slotId, 'pane')) {
      const swap = { firstSlotId: draggedSlotId, secondSlotId: slotId };
      window.falconer
        .invoke('overlay:swap-panes', swap)
        .catch((error: unknown) => log.error('overlay: panes could not be swapped', swap, error));
    }

    arrangement.endDrag();
  }
</script>

<!-- Over each pane, game or not: the game keeps running and shows through. -->
{#each panes as pane (pane.slotId)}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- biome-ignore lint/a11y/noStaticElementInteractions: Alt-dragging is a mouse shortcut: dragging the tiles does the same. -->
  <div
    class={[
      'absolute flex cursor-grab flex-col items-center justify-center gap-1.5 rounded-md border-2 bg-surface/55 text-lg',
      arrangement.dropTargetSlotId === pane.slotId ? 'border-dashed border-ink' : 'border-transparent',
      arrangement.draggedSlotId === pane.slotId && 'opacity-40',
    ]}
    style:left="{pane.bounds.x}px"
    style:top="{pane.bounds.y}px"
    style:width="{pane.bounds.width}px"
    style:height="{pane.bounds.height}px"
    draggable="true"
    ondragstart={(event) => {
      log.info('overlay: dragging the pane of', pane.slotId);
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
    <strong class="rounded bg-surface/80 px-2 py-0.5">{pane.name}</strong>
    <span class="rounded bg-surface/80 px-2 py-0.5 text-xs text-ink-muted">
      Drag onto another pane to swap them
    </span>
  </div>
{/each}
