<script lang="ts">
  import { huntRouteClicks } from '@renderer/clicks/huntRouteClicks';
  import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { huntRouteDrafts } from '@renderer/stores/huntRouteDrafts.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import {
    MAX_ROUTE_HUNTS,
    MIN_ROUTE_HUNTS,
    readRouteStartBlock,
  } from '@shared/huntEntry/readRouteStartBlock';
  import type { HuntKillRates } from '@shared/views/HuntKillRates';
  import type { HuntRouteStop } from '@shared/views/HuntRoute';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import BestiaryTable from './BestiaryTable.svelte';
  import { listBestiaryRows } from './listBestiaryRows';
  import { listRouteTimes } from './listRouteTimes';
  import { moveStop } from './moveStop';
  import { pickDefaultTier } from './pickDefaultTier';
  import RouteSlot from './RouteSlot.svelte';
  import RouteTimeline from './RouteTimeline.svelte';

  interface Props {
    characterId: string;
    characterName: string;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { characterId, characterName, slotId, hunts }: Props = $props();

  let rates = $state.raw<HuntKillRates>({});
  let list = $state<HTMLOListElement>();

  /** The route's places, from 0. */
  const PLACES = [...Array(MAX_ROUTE_HUNTS).keys()];

  const route = $derived(ownViews.get(slotId, 'huntRoute'));
  const entry = $derived(ownViews.get(slotId, 'huntEntry'));
  const bestiary = $derived(ownViews.get(slotId, 'sheet')?.bestiary ?? null);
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
  const rows = $derived(
    listBestiaryRows(
      filterHunts(hunts, huntSearches.get(characterId)),
      bestiary,
      cyclopedia.all?.monsters ?? {},
      rates,
      stops,
    ),
  );
  // What the lap indicator times: a member's is the leader's run, not their own saved route.
  const timedStops = $derived(route?.leaderRoute?.stops ?? (isRunning ? saved : stops));
  const walkedIndex = $derived(
    route?.leaderRoute?.current ?? (isRunning ? (route?.activeIndex ?? -1) : -1),
  );

  /** The route's stops without a measured lap: "On route" waits for them. */
  const unmeasured = $derived(
    stops.filter(({ huntId, tier }) => {
      const laps = rates[huntId]?.laps;

      return !laps || (laps.tier !== null && laps.tier !== tier);
    }).length,
  );

  // The server sends all of these by itself: nothing is asked of the game.
  $effect(() => {
    for (const name of ['huntRoute', 'huntEntry', 'sheet'] as const) {
      if (!ownViews.get(slotId, name)) ownViews.load(slotId, name);
    }
  });

  // Read again as the counts move; the app's own figures, nothing goes to the game.
  $effect(() => {
    void bestiary;
    window.falconer
      .invoke('hunt-rates:view', { character: characterName })
      .then((read) => (rates = read))
      .catch((error: unknown) => Logger.error('kill rates not read', error));
  });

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

  function save(changed: HuntRouteStop[]): void {
    if (isRunning) huntRouteDrafts.set(characterId, changed);
    else huntRouteClicks.save(slotId, changed);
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
  function move(huntId: string, to: number): void {
    const moved = moveStop(stops, huntId, to);
    if (moved !== stops) save(moved);
  }

  function step(card: HTMLElement | undefined, from: number, by: -1 | 1): void {
    const huntId = stops[from]?.huntId;
    if (!huntId || !stops[from + by]) return;

    // The places stay where they are, so the focus goes to the one the hunt moves to.
    card?.focus();
    move(huntId, from + by);
  }
</script>

<div class="@container/page">
  {#if route}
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
          class="grid grid-cols-1 items-start gap-2 @min-[30rem]/page:grid-cols-[14rem_minmax(0,1fr)] @min-[61rem]/page:grid-cols-2 @min-[94rem]/page:grid-cols-1"
        >
          <div>
            <!-- As many cards a row as fit, five at most. -->
            <ol
              bind:this={list}
              class="grid grid-cols-[repeat(auto-fill,minmax(max(8.75rem,calc((100%-1.5rem)/5)),1fr))] gap-1.5 @min-[30rem]/page:@max-[61rem]/page:grid-flow-col @min-[30rem]/page:@max-[61rem]/page:grid-cols-2 @min-[30rem]/page:@max-[61rem]/page:grid-rows-5"
            >
              {#each PLACES as index (index)}
                {@const stop = stops[index]}
                <RouteSlot
                  position={index + 1}
                  {stop}
                  hunt={hunts.find(({ id }) => id === stop?.huntId)}
                  isRequired={index < MIN_ROUTE_HUNTS}
                  isRunningHere={isRunning && stop?.huntId === walkedId}
                  {canEdit}
                  onChooseTier={(tier) => stop && chooseTier(stop.huntId, tier)}
                  onRemove={() => stop && remove(stop.huntId)}
                  onDropStop={(huntId) => move(huntId, index)}
                  onStep={(by) => step(list?.children[index + by] as HTMLElement | undefined, index, by)}
                />
              {/each}
            </ol>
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
          {#if bestiary}
            The shortest time to the next bestiary tier first, then the fewest kills left. Times are
            rough, from your own hunting; none is shown where this app saw none.
            {#if unmeasured > 0}
              "On route" waits for a measured lap of {unmeasured} of the route's {stops.length}
              hunts.
            {/if}
          {:else}
            No bestiary counts yet: the hunts are in the game's order.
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
  {:else}
    <LoadingPanel {slotId} awaited="the hunt route" />
  {/if}
</div>
