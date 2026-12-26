<script lang="ts">
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import type { MarketCatalogView, MarketSummary, MarketView } from '@shared/views/Market';
  import { findOwned } from './findOwned';
  import { nameListing } from './nameListing';
  import OfferBook from './OfferBook.svelte';

  interface Props {
    characterId: string;
    slotId: string;
    catalog: MarketCatalogView;
    market: MarketView;
    summary: MarketSummary;
  }

  let { characterId, slotId, catalog, market, summary }: Props = $props();

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);

  const items = $derived(new Map(catalog.items.map((item) => [item.itemId, item])));
  const selected = $derived(page.selected);
</script>

{#if !selected}
  <p class="m-auto text-ink-muted">Pick an item to see its offers.</p>
{:else if market.book?.itemId !== selected.itemId}
  <!-- Picked before, and only the list was asked for: its offers are one more click. -->
  <button
    type="button"
    class="m-auto rounded-md border border-line-strong px-3 py-1 text-xs hover:border-focus"
    onclick={() => marketPages.select(characterId, slotId, selected)}
  >
    Show offers
  </button>
{:else}
  <!-- One per item and tier: an open panel or a typed amount doesn't carry over. -->
  {#key `${selected.itemId}:${selected.tier}`}
    <OfferBook
      book={market.book}
      tier={selected.tier}
      name={nameListing(items, selected.itemId, selected.tier)}
      {summary}
      gold={market.gold}
      isPremium={market.isPremium}
      owned={findOwned(selected, summary, market.coins)}
    />
  {/key}
{/if}
