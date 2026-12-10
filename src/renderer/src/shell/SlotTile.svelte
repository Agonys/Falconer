<script lang="ts">
  import Feather from '@lucide/svelte/icons/feather';
  import LogIn from '@lucide/svelte/icons/log-in';
  import { arrangement } from './arrangement.svelte';
  import type { Slot } from './types';
  import { abbreviateVocation } from './vocations';
  import { workspace } from './workspace.svelte';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const character = $derived(slot.character);
  const isFocused = $derived(workspace.focusedSlotId === slot.id);

  function handleDragStart(event: DragEvent): void {
    arrangement.startDrag(slot.id, 'tile');

    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(event: DragEvent): void {
    if (!arrangement.canDropOn(slot.id, 'tile')) return;

    event.preventDefault();
    arrangement.enter(slot.id, 'tile');
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();

    const draggedSlotId = arrangement.draggedSlotId;

    if (draggedSlotId && arrangement.canDropOn(slot.id, 'tile')) workspace.swapSlots(draggedSlotId, slot.id);

    arrangement.endDrag();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: Dragging is a mouse shortcut for reordering; it isn't the only way to reach a character. -->
<div
  class="tile"
  class:empty={!character}
  class:focused={isFocused}
  class:dragged={arrangement.draggedSlotId === slot.id}
  class:drop-target={arrangement.dropTargetSlotId === slot.id}
  draggable="true"
  ondragstart={handleDragStart}
  ondragover={handleDragOver}
  ondragleave={() => arrangement.leave(slot.id)}
  ondrop={handleDrop}
  ondragend={() => arrangement.endDrag()}
>
  {#if character}
    {@const isMinimal = character.mode === 'minimal'}
    <button
      type="button"
      class="select"
      title="Focus {character.name}, level {character.level}: {character.activity}, {character.place}"
      onclick={() => workspace.focusSlot(slot.id)}
    >
      <span class="portrait">{abbreviateVocation(character.vocation)}</span>
      <span class="identity">
        <span class="name">{character.name}</span>
        <span class="muted">Level {character.level}</span>
      </span>
      <span class="activity">
        <span>{character.activity}</span>
        <span class="muted">{character.place}</span>
      </span>
    </button>

    <button
      type="button"
      class="mode"
      class:on={isMinimal}
      aria-pressed={isMinimal}
      title={isMinimal
        ? 'Minimal mode: our own view. Click for the game page.'
        : 'Game page. Click for minimal mode.'}
      aria-label="Minimal mode"
      onclick={() => workspace.toggleMode(character.id)}
    >
      <Feather size={15} aria-hidden="true" />
    </button>
  {:else}
    <button
      type="button"
      class="select"
      title={slot.isLoggedIn
        ? `${slot.rememberedName ?? 'This account'}: logged in, not in game`
        : 'Not logged in'}
      onclick={() => workspace.focusSlot(slot.id)}
    >
      <span class="portrait"><LogIn size={16} aria-hidden="true" /></span>
      <span class="identity">
        <span class="name">
          {slot.isLoggedIn ? (slot.rememberedName ?? 'Logged in') : 'Sign in'}
        </span>
        <span class="muted">{slot.isLoggedIn ? 'Not in game' : 'Not logged in'}</span>
      </span>
    </button>
  {/if}
</div>

<style>
  .tile {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 4px 8px 4px 4px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    transition: border-color 120ms;
  }

  .tile.empty {
    border-style: dashed;
  }

  .tile.focused {
    border-color: var(--focus);
  }

  .tile.dragged {
    opacity: 0.3;
  }

  .tile.drop-target {
    border-style: dashed;
    border-color: var(--ink);
  }

  .select {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    text-align: left;
  }

  .portrait {
    display: grid;
    flex: none;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 4px;
    background: var(--surface-raised);
    font-weight: 700;
  }

  .identity,
  .activity {
    display: flex;
    flex-direction: column;
    min-width: 0;
    font-size: 12px;
    white-space: nowrap;
  }

  .activity {
    flex: none;
    margin-left: auto;
    align-items: flex-end;
  }

  .name {
    overflow: hidden;
    font-size: 14px;
    font-weight: 600;
    text-overflow: ellipsis;
  }

  .muted {
    color: var(--ink-muted);
  }

  .mode {
    display: grid;
    flex: none;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius);
    background: none;
    color: var(--ink-muted);
  }

  .mode:hover {
    color: var(--ink);
  }

  /* Narrow tiles drop the least needed parts first: activity, then the portrait. */
  @container tile (width < 280px) {
    .activity {
      display: none;
    }
  }

  @container tile (width < 240px) {
    .portrait {
      display: none;
    }

    .tile {
      padding-left: 8px;
    }
  }

  .tile.empty .portrait,
  .tile.empty .name {
    color: var(--ink-muted);
  }

  .mode.on {
    border-color: var(--mode-minimal);
    background: color-mix(in srgb, var(--mode-minimal) 18%, transparent);
    color: var(--mode-minimal);
  }
</style>
