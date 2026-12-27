<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import type { HuntRouteStop } from '@shared/views/HuntRoute';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import RoutePortrait from './RoutePortrait.svelte';
  import { ROUTE_STOP_DRAG_TYPE } from './routeStopDragType';

  interface Props {
    /** From 1. */
    position: number;
    stop: HuntRouteStop | undefined;
    hunt: HuntSummary | undefined;
    isRequired: boolean;
    isRunningHere: boolean;
    canEdit: boolean;
    onChooseTier: (tier: number) => void;
    onRemove: () => void;
    /** Another stop was dropped here. */
    onDropStop: (huntId: string) => void;
    /** An arrow key on the focused card: one place back or on. */
    onStep: (step: -1 | 1) => void;
  }

  let {
    position,
    stop,
    hunt,
    isRequired,
    isRunningHere,
    canEdit,
    onChooseTier,
    onRemove,
    onDropStop,
    onStep,
  }: Props = $props();

  const name = $derived(hunt?.name ?? stop?.huntId ?? '');

  const canDrag = $derived(canEdit && stop !== undefined);

  let isDragged = $state(false);
  let isDropTarget = $state(false);

  function startDrag(event: DragEvent): void {
    if (!stop || !event.dataTransfer) return;

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(ROUTE_STOP_DRAG_TYPE, stop.huntId);
    isDragged = true;
  }

  function dragOver(event: DragEvent): void {
    if (!canEdit || !event.dataTransfer?.types.includes(ROUTE_STOP_DRAG_TYPE)) return;

    event.preventDefault();
    isDropTarget = true;
  }

  function dragLeave(event: DragEvent & { currentTarget: HTMLElement }): void {
    // Moving onto the card's own picture or name is no leaving.
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;

    isDropTarget = false;
  }

  function drop(event: DragEvent): void {
    isDropTarget = false;
    const huntId = event.dataTransfer?.getData(ROUTE_STOP_DRAG_TYPE);
    if (!canEdit || !huntId) return;

    event.preventDefault();
    onDropStop(huntId);
  }

  function pressKey(event: KeyboardEvent): void {
    // Arrows on the difficulty list are its own.
    if (!canDrag || event.target !== event.currentTarget) return;

    const isBack = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    if (!isBack && event.key !== 'ArrowRight' && event.key !== 'ArrowDown') return;

    event.preventDefault();
    onStep(isBack ? -1 : 1);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<li
  class={[
    'relative flex min-h-40 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-1.5',
    !stop && 'border-dashed border-line',
    stop && (isRunningHere ? 'border-focus bg-surface-raised' : 'border-line bg-surface-raised'),
    canDrag && 'cursor-grab active:cursor-grabbing',
    isDragged && 'opacity-40',
    isDropTarget && 'outline-2 outline-focus',
  ]}
  draggable={canDrag}
  tabindex={canDrag ? 0 : undefined}
  aria-label={stop ? `Stop ${position}: ${name}` : undefined}
  ondragstart={startDrag}
  ondragend={() => (isDragged = false)}
  ondragover={dragOver}
  ondragleave={dragLeave}
  ondrop={drop}
  onkeydown={pressKey}
>
  <span class="absolute top-1.5 left-2 text-sm text-ink-muted">{position}</span>
  {#if stop}
    <button
      type="button"
      class="absolute top-1 right-1 flex size-6 items-center justify-center rounded-md text-ink-muted enabled:hover:bg-surface enabled:hover:text-ink disabled:opacity-40"
      aria-label="Remove {name} from the route"
      title="Remove from route"
      disabled={!canEdit}
      onclick={onRemove}
    >
      <X size={16} aria-hidden="true" />
    </button>
    <RoutePortrait {hunt} size={64} />
    <span class="line-clamp-2 text-center text-sm font-bold wrap-break-word" title={name}>{name}</span>
    {#if hunt}
      <select
        class="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-1 text-sm disabled:opacity-60"
        aria-label="Difficulty of {name}"
        value={stop.tier}
        disabled={!canEdit}
        onchange={(event) => onChooseTier(Number(event.currentTarget.value))}
      >
        {#each hunt.tiers as tier (tier.index)}
          <option value={tier.index} disabled={tier.isClosed}>{tier.name}</option>
        {/each}
      </select>
    {/if}
  {:else}
    <p class="text-center text-sm text-ink-muted">{isRequired ? 'Required' : 'Optional'}</p>
  {/if}
</li>
