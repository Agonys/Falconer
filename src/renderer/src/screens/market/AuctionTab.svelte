<script lang="ts">
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import AuctionList from './AuctionList.svelte';
  import AuctionListing from './AuctionListing.svelte';
  import HistoryTable from './HistoryTable.svelte';
  import ListingBar from './ListingBar.svelte';
  import LoadButton from './LoadButton.svelte';
  import { nameListing } from './nameListing';
  import OwnOffersTable from './OwnOffersTable.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);

  const market = $derived(ownViews.get(slotId, 'market'));
  const catalog = $derived(ownViews.get(slotId, 'marketCatalog'));
  const items = $derived(new Map(catalog?.items.map((item) => [item.itemId, item])));
  const isList = $derived(page.listingTab === 'offers' && Boolean(catalog && market?.summary));
  /** Narrow panes show the list or the offers: the offers once something was picked. */
  const isOffersShown = $derived(page.selected !== null);

  function nameOf(itemId: number | null, tier: number): string {
    return nameListing(items, itemId, tier);
  }

  function load(): void {
    marketPages.load(characterId, slotId);
  }
</script>

<!--
  The item list at the left of the line and what it is over; in a narrow pane the line comes first
  and the list under it, until an item is picked.
-->
<div class="flex min-h-0 flex-1 flex-col @min-[560px]/market:flex-row">
  {#if isList && catalog && market?.summary}
    <div
      class={[
        'order-2 min-h-0 w-full flex-1 flex-col p-1.5 @min-[560px]/market:order-1',
        '@min-[560px]/market:flex @min-[560px]/market:w-53 @min-[560px]/market:flex-none',
        '@min-[560px]/market:border-r @min-[560px]/market:border-line',
        isOffersShown ? 'hidden' : 'flex',
      ]}
    >
      <AuctionList
        {characterId}
        {catalog}
        summary={market.summary}
        onSelect={(selected) => marketPages.select(characterId, slotId, selected)}
      />
    </div>
  {/if}
  <div
    class={[
      'order-1 flex min-h-0 min-w-0 flex-col gap-1.5 p-1.5 @min-[560px]/market:order-2',
      '@min-[560px]/market:flex-1',
      isList && !isOffersShown ? 'flex-none' : 'flex-1',
    ]}
  >
    <ListingBar {characterId} {slotId} />
    {#if page.listingTab === 'mine'}
      {#if market?.ownOffers}
        <OwnOffersTable offers={market.ownOffers} {nameOf} />
      {:else}
        <LoadButton text="Load my listings" onClick={load} />
      {/if}
    {:else if page.listingTab === 'history'}
      {#if market?.history}
        <HistoryTable entries={market.history} {nameOf} />
      {:else}
        <LoadButton text="Load the history" onClick={load} />
      {/if}
    {:else if catalog && market?.summary}
      <div
        class={[
          'min-h-0 flex-1 flex-col @min-[560px]/market:flex',
          isOffersShown ? 'flex' : 'hidden',
        ]}
      >
        <AuctionListing {characterId} {slotId} {catalog} {market} summary={market.summary} />
      </div>
    {:else}
      <LoadButton text="Load the auction house" onClick={load} />
    {/if}
  </div>
</div>
