<script lang="ts">
  import { huntRouteClicks } from '@renderer/clicks/huntRouteClicks';
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import HuntActionButton from '@renderer/screens/hunt/detail/HuntActionButton.svelte';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { huntKillRates } from '@renderer/stores/huntKillRates.svelte';
  import { huntRouteDrafts } from '@renderer/stores/huntRouteDrafts.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { routeSort } from '@renderer/stores/routeSort.svelte';
  import {
    MAX_ROUTE_HUNTS,
    MIN_ROUTE_HUNTS,
    readRouteStartBlock,
  } from '@shared/huntEntry/readRouteStartBlock';
  import { ROUTE_SORT_DIRECTION_LABELS, ROUTE_SORT_LABELS } from '@shared/settings/routeSort';
  import type { HuntRouteStop } from '@shared/views/HuntRoute';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import BestiaryTable from './BestiaryTable.svelte';
  import { filterBestiaryRows } from './filterBestiaryRows';
  import { listBestiaryRows } from './listBestiaryRows';
  import { listRouteTimes } from './listRouteTimes';
  import { moveStop } from './moveStop';
  import { pickDefaultTier } from './pickDefaultTier';
  import RouteSlots from './RouteSlots.svelte';
  import RouteTimeline from './RouteTimeline.svelte';
  import { sortBestiaryRows } from './sortBestiaryRows';

  interface Props {
    characterId: string;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { characterId, slotId, hunts }: Props = $props();

  // HuntScreen reads these before this page is opened.
  const rates = $derived(huntKillRates.get(characterId));
  const route = $derived(ownViews.get(slotId, 'huntRoute'));
  const entry = $derived(ownViews.get(slotId, 'huntEntry'));
  const huntingNow = $derived(hunts.find(({ id }) => id === entry?.place.huntId));
  const sheet = $derived(ownViews.get(slotId, 'sheet'));
  const bestiary = $derived(sheet?.bestiary ?? null);
  const saved = $derived(route?.stops ?? []);
  const isRunning = $derived(route !== null && route.activeIndex !== null);
  // A running route is changed here first and sent by "Save", as in the game.
  const draft = $derived(isRunning ? huntRouteDrafts.get(characterId) : null);
  const stops = $derived(draft ?? saved);
  const canEdit = $derived(route !== null && entry !== null);
  const walkedId = $derived(saved[route?.activeIndex ?? -1]?.huntId);
  const isLeavingWalked = $derived(
    draft !== null && !draft.some(({ huntId }) => huntId === walkedId),
  );
  const startBlock = $derived(route && entry ? readRouteStartBlock(route, entry) : null);
  const routeIds = $derived(new Set(stops.map(({ huntId }) => huntId)));
  const runningIds = $derived(isRunning ? routeIds : new Set<string>());
  const listed = $derived(
    listBestiaryRows(hunts, bestiary, cyclopedia.all?.monsters ?? {}, rates ?? {}, stops),
  );
  // Apart from the listing: a new search or order builds no row again.
  const matching = $derived(filterBestiaryRows(listed, huntSearches.get(characterId)));
  const rows = $derived(sortBestiaryRows(matching, routeSort.current, runningIds));
  // What the lap indicator times: a member's is the leader's run, not their own saved route.
  const timedStops = $derived(route?.leaderRoute?.stops ?? (isRunning ? saved : stops));
  const walkedIndex = $derived(
    route?.leaderRoute?.current ?? (isRunning ? (route?.activeIndex ?? -1) : -1),
  );

  /** The route's stops without a measured lap: "On route" waits for them. */
  const unmeasured = $derived(
    stops.filter(({ huntId, tier }) => {
      const laps = rates?.[huntId]?.laps;

      return !laps || (laps.tier !== null && laps.tier !== tier);
    }).length,
  );

  function isSame(one: HuntRouteStop[], other: HuntRouteStop[]): boolean {
    return (
      one.length === other.length &&
      one.every(({ huntId, tier }, i) => huntId === other[i]?.huntId && tier === other[i]?.tier)
    );
  }

  // Saved, undone by hand or the route stopped: nothing is left to save.
  $effect(() => {
    if (!route) return;
    const kept = huntRouteDrafts.get(characterId);
    if (kept && (!isRunning || isSame(kept, saved))) huntRouteDrafts.reset(characterId);
  });

  function save(changed: HuntRouteStop[]): Promise<void> {
    if (!isRunning) return huntRouteClicks.save(slotId, changed);

    huntRouteDrafts.set(characterId, changed);

    return Promise.resolve();
  }

  function chooseTier(huntId: string, tier: number): void {
    save(stops.map((stop) => (stop.huntId === huntId ? { huntId, tier } : stop)));
  }

  function remove(huntId: string): void {
    save(stops.filter((stop) => stop.huntId !== huntId));
  }

  function add(hunt: HuntSummary): void {
    save([...stops, { huntId: hunt.id, tier: pickDefaultTier(hunt) }]);
  }

  /** One drop or arrow press: the whole route once, as any other change; none if nothing moved. */
  function move(huntId: string, to: number): Promise<void> {
    const moved = moveStop(stops, huntId, to);

    return moved === stops ? Promise.resolve() : save(moved);
  }
</script>

<div class="@container/page">
  <!-- Nothing of the page before all it draws from is in: without the laps or the bestiary counts
       it would say there are none, and sort the table by less than it has. -->
  {#if route && rates && entry && sheet}
    <!-- The layout follows the user's pictures, by the pane's width. From 94rem the route is a
         third (never under four cards, 37.625rem) and the table two; under it the table is below. -->
    <div
      class="grid grid-cols-1 items-start gap-4 @min-[94rem]:grid-cols-[minmax(37.625rem,1fr)_minmax(0,2fr)]"
    >
      <section class="flex min-w-0 flex-col gap-2" aria-label="Hunt route">
        <p class="text-sm text-ink-muted">
          Pick at least {MIN_ROUTE_HUNTS} hunts, up to {MAX_ROUTE_HUNTS}. The character walks one
          full lap of each and moves on to the next, round and round, until you leave the hunt.
        </p>
        <div class="flex flex-wrap items-center gap-2">
          {#if draft}
            <button
              type="button"
              class="rounded-lg border border-focus px-3 py-1.5 text-sm font-bold enabled:hover:bg-surface-raised disabled:border-line disabled:opacity-60"
              disabled={draft.length < MIN_ROUTE_HUNTS}
              onclick={() => huntRouteClicks.save(slotId, draft)}
            >
              Save route
            </button>
            <button
              type="button"
              class="rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-focus"
              onclick={() => huntRouteDrafts.reset(characterId)}
            >
              Discard
            </button>
          {:else if isRunning}
            <button
              type="button"
              class="rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-focus"
              onclick={() => huntRouteClicks.stop(slotId)}
            >
              Stop route
            </button>
          {:else}
            <button
              type="button"
              class="rounded-lg border border-focus px-3 py-1.5 text-sm font-bold enabled:hover:bg-surface-raised disabled:border-line disabled:opacity-60"
              disabled={!entry || startBlock !== null}
              onclick={() => huntRouteClicks.start(slotId)}
            >
              Start route
            </button>
          {/if}
          <!-- Back to town from here, for another route: inside a hunt the button only leaves. -->
          {#if huntingNow}
            <HuntActionButton {slotId} hunt={huntingNow} tier={0} isCompact />
          {/if}
          <p class="min-w-40 flex-1 text-sm text-ink-muted">
            {#if draft && draft.length < MIN_ROUTE_HUNTS}
              A running route needs at least {MIN_ROUTE_HUNTS} hunts. Add one, or discard and stop
              the route.
            {:else if isLeavingWalked}
              Saving moves the route on from {hunts.find(({ id }) => id === walkedId)?.name} now.
            {:else if draft}
              Unsaved changes: the running route stays as it was until you save.
            {:else if route.leaderName}
              {route.leaderName}'s route. The party follows the leader.
            {:else if route.activeIndex !== null}
              Running: hunt {route.activeIndex + 1} of {stops.length}.
            {:else}
              {startBlock ?? `${stops.length} hunts on the route.`}
            {/if}
          </p>
        </div>
        <!-- The cards and the lap times: one over the other in the side-by-side column, halves of
             a stacked pane from 61rem, and under that the cards in two columns, 1 to 5 and 6 to
             10, with the lap times beside them. -->
        <div
          class="grid grid-cols-1 items-start gap-2 @min-[30rem]/page:grid-cols-[24rem_minmax(0,1fr)] @min-[61rem]/page:grid-cols-2 @min-[94rem]/page:grid-cols-1"
        >
          <div>
            <RouteSlots
              {stops}
              {hunts}
              walkedId={isRunning ? walkedId : undefined}
              {canEdit}
              onChooseTier={chooseTier}
              onRemove={remove}
              onMove={move}
            />
          </div>
          {#if timedStops.length > 0}
            <RouteTimeline
              times={listRouteTimes(timedStops, hunts, rates)}
              {walkedIndex}
              lap={route.lap ?? null}
              leaderName={route.leaderRoute ? route.leaderName : null}
            />
          {/if}
        </div>
      </section>

      <section class="flex min-w-0 flex-col gap-2" aria-label="Hunts for the bestiary">
        <p class="text-sm text-ink-muted">
          {#if isRunning && routeSort.current.isRouteOnTop}
            The running route's hunts come first.
          {/if}
          {#if routeSort.current.sortBy !== 'default'}
            Sorted by {ROUTE_SORT_LABELS[routeSort.current.sortBy]},
            {ROUTE_SORT_DIRECTION_LABELS[routeSort.current.direction].toLowerCase()}; rows without
            one last.
          {:else if bestiary}
            The shortest time to the next bestiary tier first, then the fewest kills left.
          {:else}
            No bestiary counts yet: the hunts are in the game's order.
          {/if}
          {#if bestiary}
            Times are rough, from your own hunting; none is shown where this app saw none.
            {#if unmeasured > 0}
              "On route" waits for a measured lap of {unmeasured} of the route's {stops.length}
              hunts.
            {/if}
          {/if}
        </p>
        <BestiaryTable
          {rows}
          {canEdit}
          {routeIds}
          huntingId={entry?.place.huntId}
          isRouteFull={stops.length >= MAX_ROUTE_HUNTS}
          onAdd={add}
        />
      </section>
    </div>
  {:else if !route}
    <LoadingPanel {slotId} awaited="the hunt route" />
  {:else}
    <div class="flex justify-center p-8">
      <LoadingSpinner size="lg" class="text-ink-muted" />
    </div>
  {/if}
</div>
