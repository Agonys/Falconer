<script lang="ts">
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import BestiaryTableRow from './BestiaryTableRow.svelte';
  import type { BestiaryHuntRow } from './listBestiaryRows';

  interface Props {
    rows: BestiaryHuntRow[];
    /** Whether the route can be changed at all right now. */
    canEdit: boolean;
    isRouteFull: boolean;
    /** The hunts on the route, by id. */
    routeIds: ReadonlySet<string>;
    /** The hunt the character is in; null or undefined: none. */
    huntingId: string | null | undefined;
    onAdd: (hunt: HuntSummary) => void;
  }

  let { rows, canEdit, isRouteFull, routeIds, huntingId, onAdd }: Props = $props();

  // A row for every monster of every hunt takes a fifth of a second to build, so the page opens
  // with what a window shows and the rest follows, a batch after each frame.
  const FIRST_ROWS = 20;
  const BATCH_ROWS = 40;

  let drawnCount = $state(FIRST_ROWS);

  $effect(() => {
    if (drawnCount >= rows.length) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => (drawnCount += BATCH_ROWS));
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  });

  function isShut({ isClosed, tiers }: HuntSummary): boolean {
    return isClosed === true || (tiers.length > 0 && tiers.every((tier) => tier.isClosed));
  }

  function whyNot(hunt: HuntSummary): string | null {
    if (isShut(hunt)) return "Closed by the game's operators";

    return isRouteFull ? 'Route full: remove a hunt to add this one' : null;
  }
</script>

<div class="@container">
  <div
    class="grid grid-cols-[4rem_minmax(0,1fr)_4.5rem_5.5rem] gap-x-3 px-2 pb-1 text-sm text-ink-muted @min-[38rem]:grid-cols-[4rem_minmax(0,2fr)_minmax(0,3fr)_5rem_7rem] @min-[44rem]:grid-cols-[4rem_minmax(0,2fr)_minmax(0,3fr)_5.5rem_5rem_7rem]"
    aria-hidden="true"
  >
    <span class="col-start-2">Monster</span>
    <span class="hidden @min-[38rem]:block">Progress</span>
    <span class="hidden text-right @min-[44rem]:block">Avg. lap</span>
    <span class="text-right">In hunt</span>
    <span class="text-right">On route</span>
  </div>
  <ul class="flex flex-col gap-1">
    {#each rows.slice(0, drawnCount) as row (`${row.hunt.id}:${row.monster.bestiaryId ?? row.monster.name}`)}
      {@const isSelected = routeIds.has(row.hunt.id)}
      {@const reason = isSelected ? null : whyNot(row.hunt)}
      <BestiaryTableRow
        {row}
        {isSelected}
        {reason}
        isHuntingNow={row.hunt.id === huntingId}
        isGrayed={isSelected || isShut(row.hunt)}
        canAdd={canEdit && !isSelected && reason === null}
        onAdd={() => onAdd(row.hunt)}
      />
    {:else}
      <li class="text-sm text-ink-muted">No hunts match.</li>
    {/each}
  </ul>
</div>
