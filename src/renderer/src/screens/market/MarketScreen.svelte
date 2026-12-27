<script lang="ts">
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { marketRequests } from '@renderer/stores/marketRequests.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { untrack } from 'svelte';
  import AuctionTab from './AuctionTab.svelte';
  import { listMissingMarketActions } from './listMissingMarketActions';
  import TradersTab from './TradersTab.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');

  $effect(() => {
    for (const name of ['market', 'marketCatalog', 'traders'] as const) {
      if (!ownViews.get(slotId, name)) ownViews.load(slotId, name);
    }
  });

  // Asks for what the shown tab lacks, once: the screen loads by itself. Only reads.
  $effect(() => {
    if (!isInGame) return;

    const missing = listMissingMarketActions(page, {
      market: ownViews.get(slotId, 'market'),
      catalog: ownViews.get(slotId, 'marketCatalog'),
      traders: ownViews.get(slotId, 'traders'),
    });
    untrack(() => {
      for (const action of missing) marketRequests.ask(slotId, action);
    });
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
