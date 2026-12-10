<script lang="ts">
  import { arrangement } from './arrangement.svelte';
  import EmptySlot from './EmptySlot.svelte';
  import GamePagePlaceholder from './GamePagePlaceholder.svelte';
  import InsightSidePanel from './InsightSidePanel.svelte';
  import SitePagePlaceholder from './SitePagePlaceholder.svelte';
  import ScreenView from './screens/ScreenView.svelte';
  import type { Slot } from './types';
  import { getView } from './views';
  import { workspace } from './workspace.svelte';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const character = $derived(slot.character);
  const isFocused = $derived(workspace.focusedSlotId === slot.id);
  const isArranging = $derived(arrangement.isAltHeld && workspace.isSplit);

  function handleDragStart(event: DragEvent): void {
    // `draggable` can lag behind Alt (a key-up lost during the last drag): the press itself decides.
    if (!event.altKey) {
      event.preventDefault();
      arrangement.isAltHeld = false;

      return;
    }

    arrangement.startDrag(slot.id, 'pane');

    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(event: DragEvent): void {
    if (!arrangement.canDropOn(slot.id, 'pane')) return;

    event.preventDefault();
    arrangement.enter(slot.id, 'pane');
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();

    const draggedSlotId = arrangement.draggedSlotId;

    if (draggedSlotId && arrangement.canDropOn(slot.id, 'pane')) workspace.swapPanes(draggedSlotId, slot.id);

    arrangement.endDrag();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: Pointer focus and Alt-dragging are mouse shortcuts: Ctrl+1–4 and the tiles reach the same. -->
<div
  class="pane"
  class:focused={isFocused}
  class:drop-target={arrangement.dropTargetSlotId === slot.id}
  draggable={isArranging}
  onpointerdown={() => workspace.focusSlot(slot.id)}
  ondragstart={handleDragStart}
  ondragover={handleDragOver}
  ondragleave={() => arrangement.leave(slot.id)}
  ondrop={handleDrop}
  ondragend={() => arrangement.endDrag()}
>
  {#if isArranging}
    <!-- In the real app this is a transparent view above the game page, which takes the mouse. -->
    <div class="arrange-cover" class:dragged={arrangement.draggedSlotId === slot.id}>
      <strong>{character?.name ?? slot.rememberedName ?? 'Not logged in'}</strong>
      <span>Drag onto another pane to swap them</span>
    </div>
  {/if}

  {#if !character && slot.isSitePageOpen}
    <SitePagePlaceholder {slot} />
  {:else if !character}
    <EmptySlot {slot} />
  {:else}
    {@const view = getView(character.viewId)}
    {@const isRegular = character.mode === 'regular'}
    {#if isRegular && view.group === 'game'}
      <GamePagePlaceholder {character} />
    {:else if isRegular && view.group === 'insight' && !workspace.isSplit}
      <div class="with-side-panel">
        <GamePagePlaceholder {character} />
        <InsightSidePanel {character} {view} />
      </div>
    {:else}
      <ScreenView {character} {view} replacesGamePage={isRegular} />
    {/if}
  {/if}
</div>

<style>
  .pane {
    position: relative;
    min-width: 0;
    min-height: 0;
    padding: 2px;
    border: 2px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface-raised);
    container-type: size;
    transition: border-color 120ms;
  }

  .pane.focused {
    border-color: var(--focus);
  }

  .pane.drop-target {
    border-style: dashed;
    border-color: var(--ink);
  }

  .arrange-cover {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border-radius: var(--radius);
    background: color-mix(in srgb, var(--surface) 92%, transparent);
    font-size: 18px;
    cursor: grab;
  }

  .arrange-cover span {
    font-size: 12px;
    color: var(--ink-muted);
  }

  .arrange-cover.dragged {
    opacity: 0.4;
  }

  .with-side-panel {
    display: flex;
    height: 100%;
    gap: 2px;
  }
</style>
