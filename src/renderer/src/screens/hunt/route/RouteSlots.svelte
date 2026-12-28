<script lang="ts">
  import { MAX_ROUTE_HUNTS, MIN_ROUTE_HUNTS } from '@shared/huntEntry/readRouteStartBlock';
  import type { HuntRouteStop } from '@shared/views/HuntRoute';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import { type HeldStop, listRoutePlaces } from './listRoutePlaces';
  import RouteSlot from './RouteSlot.svelte';
  import { ROUTE_STOP_DRAG_TYPE } from './routeStopDragType';

  interface Props {
    stops: HuntRouteStop[];
    hunts: HuntSummary[];
    /** The hunt the running route is at. */
    walkedId: string | undefined;
    canEdit: boolean;
    onChooseTier: (huntId: string, tier: number) => void;
    onRemove: (huntId: string) => void;
    /** Done once the route shows the move, or would never. */
    onMove: (huntId: string, to: number) => Promise<void>;
  }

  let { stops, hunts, walkedId, canEdit, onChooseTier, onRemove, onMove }: Props = $props();

  let list = $state<HTMLOListElement>();
  let held = $state.raw<HeldStop | null>(null);

  const places = $derived(listRoutePlaces(stops, held, MAX_ROUTE_HUNTS));

  function isOurs(event: DragEvent): boolean {
    return canEdit && held !== null && !!event.dataTransfer?.types.includes(ROUTE_STOP_DRAG_TYPE);
  }

  /** The place under the cursor; null between the cards. */
  function readPlace(event: DragEvent): number | null {
    const card = (event.target as Element).closest('li');
    const index = card ? Array.prototype.indexOf.call(list?.children ?? [], card) : -1;

    return index >= 0 ? index : null;
  }

  // The places never move, only what they show: the target stays put under a still cursor.
  function dragOver(event: DragEvent): void {
    if (!held || !isOurs(event)) return;

    event.preventDefault();
    const target = readPlace(event);
    if (target !== null && target !== held.target) held = { ...held, target };
  }

  function dragLeave(event: DragEvent): void {
    if (!held || !list) return;
    // By where the cursor is: the card's contents changing under it also reports a leave.
    const { left, right, top, bottom } = list.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    if (x > left && x < right && y > top && y < bottom) return;

    held = { ...held, target: null };
  }

  async function drop(event: DragEvent): Promise<void> {
    if (!held || !isOurs(event)) return;

    event.preventDefault();
    const { huntId, target } = held;
    if (target === null) {
      held = null;
      return;
    }

    const dropped = { huntId, target, isDropped: true };
    held = dropped;
    await onMove(huntId, target);
    if (held === dropped) held = null;
  }

  function endDrag(event: DragEvent): void {
    // A drop clears it itself, once the new order is in.
    if (event.dataTransfer?.dropEffect === 'none') held = null;
  }

  function step(from: number, by: -1 | 1): void {
    const huntId = stops[from]?.huntId;
    if (!huntId || !stops[from + by]) return;

    // The places stay where they are, so the focus goes to the one the hunt moves to.
    (list?.children[from + by] as HTMLElement | undefined)?.focus();
    void onMove(huntId, from + by);
  }
</script>

<!-- As many cards a row as fit, five at most. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<ol
  bind:this={list}
  class={[
    'grid grid-cols-[repeat(auto-fill,minmax(max(8.75rem,calc((100%-1.5rem)/5)),1fr))] gap-1.5 @min-[30rem]/page:@max-[61rem]/page:grid-flow-col @min-[30rem]/page:@max-[61rem]/page:grid-cols-2 @min-[30rem]/page:@max-[61rem]/page:grid-rows-5',
    held && '[&_li_*]:pointer-events-none',
  ]}
  ondragover={dragOver}
  ondragleave={dragLeave}
  ondrop={drop}
>
  {#each places as { stop, isGap }, index (index)}
    <RouteSlot
      position={index + 1}
      {stop}
      {isGap}
      hunt={hunts.find(({ id }) => id === stop?.huntId)}
      isRequired={index < MIN_ROUTE_HUNTS}
      isRunningHere={stop !== undefined && stop.huntId === walkedId}
      {canEdit}
      onChooseTier={(tier) => stop && onChooseTier(stop.huntId, tier)}
      onRemove={() => stop && onRemove(stop.huntId)}
      onDragStart={(huntId) => (held = { huntId, target: null, isDropped: false })}
      onDragEnd={endDrag}
      onStep={(by) => step(index, by)}
    />
  {/each}
</ol>
