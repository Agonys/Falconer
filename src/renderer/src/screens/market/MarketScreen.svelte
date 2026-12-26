<script lang="ts">
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import AuctionTab from './AuctionTab.svelte';
  import TradersTab from './TradersTab.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);

  $effect(() => {
    for (const name of ['market', 'marketCatalog', 'traders'] as const) {
      if (!ownViews.get(slotId, name)) ownViews.load(slotId, name);
    }
  });
</script>

<!-- The auction house reaches the pane's edges, with its own lines; the traders are padded. -->
<div
  class={[
    'flex min-h-0 flex-1 flex-col',
    // The auction also asks how tall it is; the traders' cards may be taller than the pane.
    page.tab === 'traders' ? '@container/market p-2.5' : '[container:market/size]',
  ]}
>
  {#if page.tab === 'traders'}
    <TradersTab {characterId} {slotId} />
  {:else}
    <AuctionTab {characterId} {slotId} />
  {/if}
</div>
