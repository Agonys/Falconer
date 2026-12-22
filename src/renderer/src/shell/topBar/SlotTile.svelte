<script lang="ts">
  import Feather from '@lucide/svelte/icons/feather';
  import LogIn from '@lucide/svelte/icons/log-in';
  import RotateCw from '@lucide/svelte/icons/rotate-cw';
  import { abbreviateVocation } from '@renderer/game/vocations';
  import { describeBoss } from '@renderer/shell/topBar/describeBoss';
  import MinimalPortrait from '@renderer/shell/topBar/MinimalPortrait.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import {
    describeOwnConnection,
    isOwnConnectionOpen,
    ownConnections,
  } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Slot } from '@renderer/types/slot';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const CLOCK_MS = 1000;

  const character = $derived(slot.character);
  const isFocused = $derived(workspace.selectedSlotId === slot.id);
  const own = $derived(ownConnections.statuses[slot.id]);
  const ownLatencyMs = $derived(own?.state === 'in-game' ? own.latencyMs : null);

  // A boss room's line stands for the activity: its clock runs while the fight's time is said.
  const boss = $derived(workspace.inGame[slot.id]?.boss ?? null);
  let now = $state(Date.now());
  $effect(() => {
    if (boss?.endsAt == null) return;

    now = Date.now();
    const timer = setInterval(() => (now = Date.now()), CLOCK_MS);

    return () => clearInterval(timer);
  });
  const activity = $derived(boss ? describeBoss(boss, now) : character?.activity);

  /** The account's character the minimal button starts: the player's pick, else the top of the list. */
  let pickedName = $state<string | null>(null);
  const startName = $derived(
    pickedName && slot.characterNames.includes(pickedName)
      ? pickedName
      : (slot.characterNames[0] ?? slot.rememberedName),
  );

  const selectClass = 'flex min-w-0 flex-1 items-center gap-2 text-left';
  const portraitClass =
    'grid size-9 flex-none place-items-center rounded bg-surface-raised font-bold @max-[240px]/tile:hidden';
  const textColumnClass = 'flex min-w-0 flex-col text-xs whitespace-nowrap';
  const nameClass = 'truncate text-sm font-semibold';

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
    if (draggedSlotId && arrangement.canDropOn(slot.id, 'tile')) {
      workspace.swapSlots(draggedSlotId, slot.id);
    }

    arrangement.endDrag();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: Dragging is a mouse shortcut for reordering; it isn't the only way to reach a character. -->
<div
  class={[
    'flex min-w-0 flex-1 items-center gap-2 rounded-md border bg-surface py-1 pr-2 pl-1 transition-[border-color] duration-120 @max-[240px]/tile:pl-2',
    (!character || arrangement.dropTargetSlotId === slot.id) && 'border-dashed',
    arrangement.dropTargetSlotId === slot.id
      ? 'border-ink'
      : isFocused
        ? 'border-focus'
        : 'border-line',
    arrangement.draggedSlotId === slot.id && 'opacity-30',
  ]}
  draggable="true"
  ondragstart={handleDragStart}
  ondragover={handleDragOver}
  ondragleave={() => arrangement.leave(slot.id)}
  ondrop={handleDrop}
  ondragend={() => arrangement.endDrag()}
>
  {#if character}
    {@const isMinimal = character.mode === 'minimal'}
    {@const isOwnInGame = own?.state === 'in-game'}
    <button
      type="button"
      class={selectClass}
      title={[
        `Focus ${character.name}`,
        character.level !== null && `level ${character.level}`,
        activity,
        character.place,
      ]
        .filter(Boolean)
        .join(', ')}
      onclick={() => workspace.focusSlot(slot.id)}
    >
      <span class={portraitClass}>
        {#if isMinimal}
          <!-- Never the game page's drawing here: it may be older than the outfit we are told. -->
          <MinimalPortrait slotId={slot.id} fallback={abbreviateVocation(character.vocation)} />
        {:else if workspace.portraits[slot.id]}
          <!-- The game's own drawing, scaled in whole pixels like the game does. -->
          <img src={workspace.portraits[slot.id]} alt="" class="size-full [image-rendering:pixelated]" />
        {:else}
          {abbreviateVocation(character.vocation)}
        {/if}
      </span>
      <span class={textColumnClass}>
        <span class={nameClass}>{character.name}</span>
        {#if isMinimal && !isOwnInGame}
          <!-- Minimal mode without our socket in the game: what it's doing instead. -->
          <span class="text-ink-muted" title={own?.detail ?? undefined}>
            {describeOwnConnection(own)}
          </span>
        {:else if character.level !== null}
          <span class="text-ink-muted">Level {character.level}</span>
        {/if}
      </span>
      <!-- Narrow tiles drop the least needed parts first: activity, then the portrait. -->
      <span class="{textColumnClass} ml-auto flex-none items-end @max-[280px]/tile:hidden">
        <span>{activity}</span>
        <span class="text-ink-muted">{character.place}</span>
      </span>
    </button>

    {#if isMinimal && !isOwnConnectionOpen(own)}
      <button
        type="button"
        class="grid size-7 flex-none place-items-center rounded-md border border-line-strong text-ink-muted hover:text-ink"
        title="Reconnect {character.name}: a new ticket from this slot's account"
        aria-label="Reconnect"
        onclick={() => ownConnections.connect(slot.id)}
      >
        <RotateCw size={14} aria-hidden="true" />
      </button>
    {/if}
    <button
      type="button"
      class={[
        'grid size-7 flex-none place-items-center rounded-md border',
        isMinimal
          ? 'border-mode-minimal bg-mode-minimal/18 text-mode-minimal'
          : 'border-line-strong text-ink-muted hover:text-ink',
      ]}
      aria-pressed={isMinimal}
      title={isMinimal
        ? `Minimal mode: our own connection${ownLatencyMs === null ? '' : ` (${ownLatencyMs} ms)`}. Click for the game page${isOwnInGame ? ', already in the game' : ', then enter there'}.`
        : 'Game page. Click for minimal mode: our own connection takes the character over.'}
      aria-label="Minimal mode"
      onclick={() => ownConnections.toggleMode(slot.id)}
    >
      <Feather size={15} aria-hidden="true" />
    </button>
  {:else}
    <button
      type="button"
      class={selectClass}
      title={slot.isLoggedIn
        ? `${slot.rememberedName ?? 'This account'}: logged in, not in game`
        : 'Not logged in'}
      onclick={() => workspace.focusSlot(slot.id)}
    >
      <span class="{portraitClass} text-ink-muted"><LogIn size={16} aria-hidden="true" /></span>
      <span class={textColumnClass}>
        <span class="{nameClass} text-ink-muted">
          {slot.isLoggedIn ? (slot.rememberedName ?? 'Logged in') : 'Sign in'}
        </span>
        <span class="text-ink-muted">{slot.isLoggedIn ? 'Not in game' : 'Not logged in'}</span>
      </span>
    </button>
    {#if slot.isLoggedIn && startName}
      {#if slot.characterNames.length > 1}
        <select
          class="max-w-28 min-w-0 flex-none truncate rounded-md border border-line-strong bg-surface py-1 text-xs text-ink-muted @max-[280px]/tile:hidden"
          aria-label="Character for minimal mode"
          title="The account's character minimal mode starts with"
          value={startName}
          onchange={(event) => (pickedName = event.currentTarget.value)}
        >
          {#each slot.characterNames as characterName (characterName)}
            <option value={characterName}>{characterName}</option>
          {/each}
        </select>
      {/if}
      <button
        type="button"
        class="grid size-7 flex-none place-items-center rounded-md border border-line-strong text-ink-muted hover:text-ink"
        title="Minimal mode with {startName}: our own connection, the game page never loads"
        aria-label="Minimal mode"
        onclick={() => ownConnections.startMinimal(slot.id, startName)}
      >
        <Feather size={15} aria-hidden="true" />
      </button>
    {/if}
  {/if}
</div>
