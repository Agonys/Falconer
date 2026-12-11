<script lang="ts">
  import { getView } from '@renderer/definitions/views';
  import ScreenView from '@renderer/screens/ScreenView.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Slot } from '@renderer/types/slot';
  import EmptySlot from './EmptySlot.svelte';
  import GamePagePlaceholder from './GamePagePlaceholder.svelte';
  import InsightSidePanel from './InsightSidePanel.svelte';
  import SitePagePlaceholder from './SitePagePlaceholder.svelte';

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
    if (draggedSlotId && arrangement.canDropOn(slot.id, 'pane')) {
      workspace.swapSlots(draggedSlotId, slot.id);
    }

    arrangement.endDrag();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: Pointer focus and Alt-dragging are mouse shortcuts: F1–F4 and the tiles reach the same. -->
<div
  class={[
    '@container relative min-h-0 min-w-0 rounded-md border-2 bg-surface-raised p-0.5 transition-[border-color] duration-120',
    arrangement.dropTargetSlotId === slot.id
      ? 'border-dashed border-ink'
      : isFocused
        ? 'border-focus'
        : 'border-line',
  ]}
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
    <div
      class={[
        'absolute inset-0 z-2 flex cursor-grab flex-col items-center justify-center gap-1.5 rounded-md bg-surface text-lg',
        arrangement.draggedSlotId === slot.id && 'opacity-40',
      ]}
    >
      <strong>{character?.name ?? slot.rememberedName ?? 'Not logged in'}</strong>
      <span class="text-xs text-ink-muted">Drag onto another pane to swap them</span>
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
      <GamePagePlaceholder slotId={slot.id} {character} />
    {:else if isRegular && view.group === 'insight' && !workspace.isSplit}
      <div class="flex h-full gap-0.5">
        <GamePagePlaceholder slotId={slot.id} {character} />
        <InsightSidePanel {character} {view} />
      </div>
    {:else}
      <ScreenView {character} {view} replacesGamePage={isRegular} />
    {/if}
  {/if}
</div>
