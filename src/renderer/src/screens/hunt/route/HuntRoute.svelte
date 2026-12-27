<script lang="ts">
  import { huntRouteClicks } from '@renderer/clicks/huntRouteClicks';
  import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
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
  import BestiaryHuntList from './BestiaryHuntList.svelte';
  import { pickDefaultTier } from './pickDefaultTier';
  import RouteSlot from './RouteSlot.svelte';
  import { rankBestiaryHunts } from './rankBestiaryHunts';

  interface Props {
    characterId: string;
    characterName: string;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { characterId, characterName, slotId, hunts }: Props = $props();

  let rates = $state.raw<HuntKillRates>({});

  /** The route's places, from 0. */
  const PLACES = [...Array(MAX_ROUTE_HUNTS).keys()];

  const route = $derived(ownViews.get(slotId, 'huntRoute'));
  const entry = $derived(ownViews.get(slotId, 'huntEntry'));
  const bestiary = $derived(ownViews.get(slotId, 'sheet')?.bestiary ?? null);
  const stops = $derived(route?.stops ?? []);
  const isRunning = $derived(route !== null && route.activeIndex !== null);
  const canEdit = $derived(route !== null && entry !== null && !isRunning);
  const startBlock = $derived(route && entry ? readRouteStartBlock(route, entry) : null);
  const candidates = $derived(
    filterHunts(hunts, huntSearches.get(characterId)).filter(
      ({ id }) => !stops.some((stop) => stop.huntId === id),
    ),
  );
  const ranked = $derived(
    rankBestiaryHunts(candidates, bestiary, cyclopedia.all?.monsters ?? {}, rates),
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

  function save(changed: HuntRouteStop[]): void {
    huntRouteClicks.save(slotId, changed);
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
</script>

<div class="@container">
  {#if route}
    <div class="flex flex-col gap-4">
      <section class="flex min-w-0 flex-col gap-2" aria-label="Hunt route">
        <p class="text-sm text-ink-muted">
          Pick at least {MIN_ROUTE_HUNTS} hunts, up to {MAX_ROUTE_HUNTS}. The character walks one
          full lap of each and moves on to the next, round and round, until you leave the hunt.
        </p>
        <div class="flex flex-wrap items-center gap-2">
          {#if isRunning}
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
          <p class="min-w-40 flex-1 text-xs text-ink-muted">
            {#if route.leaderName}
              {route.leaderName}'s route. The party follows the leader.
            {:else if route.activeIndex !== null}
              Running: hunt {route.activeIndex + 1} of {stops.length}. Stop the route to change it.
            {:else}
              {startBlock ?? `${stops.length} hunts on the route.`}
            {/if}
          </p>
        </div>
        <!-- Two rows, 1 to 5 and 6 to 10; a narrow pane wraps them. -->
        <ol class="grid grid-cols-2 gap-1.5 @min-[22rem]:grid-cols-3 @min-[34rem]:grid-cols-5">
          {#each PLACES as index (index)}
            {@const stop = stops[index]}
            <RouteSlot
              position={index + 1}
              {stop}
              hunt={hunts.find(({ id }) => id === stop?.huntId)}
              isRequired={index < MIN_ROUTE_HUNTS}
              isRunningHere={route.activeIndex === index}
              {canEdit}
              onChooseTier={(tier) => stop && chooseTier(stop.huntId, tier)}
              onRemove={() => stop && remove(stop.huntId)}
            />
          {/each}
        </ol>
      </section>

      <section class="flex min-w-0 flex-col gap-2" aria-label="Hunts for the bestiary">
        <p class="text-sm text-ink-muted">
          {#if bestiary}
            Fewest kills left first: each monster's kills to its next bestiary stage. Times (~) are
            rough, from your own kills in that hunt; none is shown where this app saw none.
          {:else}
            No bestiary counts yet: the hunts are in the game's order.
          {/if}
        </p>
        <BestiaryHuntList
          {ranked}
          canAdd={canEdit && stops.length < MAX_ROUTE_HUNTS}
          onAdd={({ hunt }) => add(hunt)}
        />
      </section>
    </div>
  {:else}
    <LoadingPanel {slotId} awaited="the hunt route" />
  {/if}
</div>
