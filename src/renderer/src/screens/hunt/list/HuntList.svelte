<script lang="ts">
  import { huntFavoriteClicks } from '@renderer/clicks/huntFavoriteClicks';
  import { huntFilters } from '@renderer/stores/huntFilters.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import type { Character } from '@renderer/types/character';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import { arrangeHunts } from './arrangeHunts';
  import { filterHunts } from './filterHunts';
  import HuntTile from './HuntTile.svelte';
  import { pickFavouriteHunts } from './pickFavouriteHunts';

  interface Props {
    character: Character;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { character, slotId, hunts }: Props = $props();

  const searched = $derived(filterHunts(hunts, huntSearches.get(character.id)));
  const filter = $derived(huntFilters.get(character.id));
  const matches = $derived(arrangeHunts(searched, filter));
  const favoriteIds = $derived(ownViews.get(slotId, 'huntFavorites'));
  const favourites = $derived(pickFavouriteHunts(matches, favoriteIds ?? []));
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');

  let scroller: Element | null = null;

  // Back from a hunt's details or from Analysis: the list is scrolled as it was left.
  function restoreScroll(node: HTMLElement): void {
    scroller = node.closest('[data-screen-scroll]');
    const top = huntPages.listScroll(character.id);
    // After the list is laid out.
    requestAnimationFrame(() => scroller?.scrollTo({ top }));
  }

  function openHunt(huntId: string): void {
    huntPages.keepListScroll(character.id, scroller?.scrollTop ?? 0);
    huntPages.open(character.id, slotId, huntId);
  }
</script>

{#snippet grid(label: string, listed: HuntSummary[])}
  <ul class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3" aria-label={label}>
    {#each listed as hunt (hunt.id)}
      {@const isFavorite = favoriteIds?.includes(hunt.id) ?? false}
      <HuntTile
        {hunt}
        {isFavorite}
        onOpen={() => openHunt(hunt.id)}
        onToggleFavorite={favoriteIds && isInGame
          ? () => huntFavoriteClicks.set(slotId, hunt.id, !isFavorite)
          : null}
      />
    {/each}
  </ul>
{/snippet}

{#if matches.length > 0}
  <div class="flex flex-col gap-4" use:restoreScroll>
    {#if favourites.length > 0}
      <section class="flex flex-col gap-2">
        <h4 class="text-xs font-bold text-ink-muted uppercase">Favourites</h4>
        {@render grid('Favourite hunts', favourites)}
      </section>
      <section class="flex flex-col gap-2">
        <h4 class="text-xs font-bold text-ink-muted uppercase">All hunts</h4>
        {@render grid('Hunts', matches)}
      </section>
    {:else}
      {@render grid('Hunts', matches)}
    {/if}
  </div>
{:else if searched.length > 0}
  <!-- The search found some: it is the record filter that left none. -->
  <div class="flex flex-col items-start gap-2">
    <p class="text-ink-muted" role="status">
      {searched.length < hunts.length ? 'No matching hunt has' : 'No hunt has'}
      a {filter.records} record of yours yet.
    </p>
    <button
      type="button"
      class="rounded-md border border-line-strong px-2.5 py-1 text-sm hover:border-focus"
      onclick={() => huntFilters.change(character.id, { isRecordedOnly: false })}
    >
      Clear the filter
    </button>
  </div>
{:else}
  <p class="text-ink-muted" role="status">No hunts match.</p>
{/if}
