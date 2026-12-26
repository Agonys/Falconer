<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import { marketClicks } from '@renderer/clicks/marketClicks';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import type { TradeSide } from '@shared/workspace/MarketSpots';
  import { FIELD_CLASSES } from './fieldClasses';
  import {
    filterTraderRows,
    listTradable,
    listTraderCategories,
    sortByCategory,
    type TraderRow,
  } from './listTraderRows';
  import TraderList from './TraderList.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  const SIDES: { value: TradeSide; text: string }[] = [
    { value: 'buy', text: 'Buy' },
    { value: 'sell', text: 'Sell' },
  ];
  const BUTTON_CLASSES = 'rounded-md border px-2 py-0.5 text-xs hover:border-focus';

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);
  const view = $derived(ownViews.get(slotId, 'traders'));
  const creatureIds = $derived(view?.creatureProductIds ?? []);
  const shopRows = $derived(listTradable(view?.shopOffers ?? [], page.side, view?.sellable ?? {}));
  /** The Valuables trader only sells to the player. */
  const valuablesRows = $derived(listTradable(view?.valuables?.offers ?? [], 'buy', {}));
  const categories = $derived(
    listTraderCategories([...shopRows, ...valuablesRows], creatureIds),
  );
  const category = $derived(
    categories.some(({ key }) => key === page.traderCategory) ? page.traderCategory : '',
  );
  const query = $derived({ search: page.traderSearch, category });
  const shownShopRows = $derived(
    sortByCategory(filterTraderRows(shopRows, creatureIds, query), creatureIds),
  );
  const shownValuablesRows = $derived(filterTraderRows(valuablesRows, creatureIds, query));
  const wallet = $derived(view?.valuables?.wallet ?? {});
  const currencies = $derived(
    new Map(
      (view?.valuables?.offers ?? []).flatMap(({ currency }) =>
        currency ? [[currency.itemId, currency.name]] : [],
      ),
    ),
  );

  /** Whether the character has the gold; only what is known can dim a row. */
  function isAffordableInShop({ price }: TraderRow): boolean {
    return page.side === 'sell' || view?.gold == null || view.gold >= price;
  }

  function isAffordableInValuables({ offer, price }: TraderRow): boolean {
    return (
      (!offer.currency || (wallet[offer.currency.itemId] ?? 0) >= price) &&
      offer.extraCosts.every(({ itemId, count }) => (wallet[itemId] ?? count) >= count)
    );
  }
</script>

<div class="flex flex-wrap items-center gap-2">
  <input
    type="search"
    class="{FIELD_CLASSES} flex-1 basis-32"
    placeholder="Search both…"
    aria-label="Search items"
    bind:value={page.traderSearch}
  />
  <select
    class={FIELD_CLASSES}
    aria-label="Category"
    bind:value={() => category, (value) => (page.traderCategory = value)}
  >
    <option value="">All items</option>
    {#each categories as { key, name } (key)}
      <option value={key}>{name}</option>
    {/each}
  </select>
</div>

<!-- Two currencies, two cards: side by side, or one over the other in a narrow pane. -->
<div class="flex min-h-0 flex-1 flex-col gap-2 @min-[560px]:flex-row">
  <section
    class="flex min-h-32 min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-line-strong p-2"
    aria-label="City shop"
  >
    <header class="flex items-center gap-1">
      <h4 class="mr-auto text-sm font-bold">NPC <span class="text-xs text-gold">gold</span></h4>
      {#each SIDES as { value, text } (value)}
        <button
          type="button"
          class={[BUTTON_CLASSES, value === page.side ? 'border-focus bg-line' : 'border-line']}
          aria-pressed={value === page.side}
          onclick={() => marketPages.chooseSide(characterId, value)}
        >
          {text}
        </button>
      {/each}
    </header>
    {#if view?.shopOffers}
      <TraderList
        rows={shownShopRows}
        emptyText={shopRows.length > 0 ? 'No item matches.' : 'Nothing to list.'}
        isAffordable={isAffordableInShop}
      />
    {:else}
      <button
        type="button"
        class="{BUTTON_CLASSES} m-auto border-line-strong"
        onclick={() => marketClicks.act(slotId, { type: 'open-shop' })}
      >
        Show the city shop
      </button>
    {/if}
  </section>

  <section
    class="flex min-h-32 min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-gold/50 p-2"
    aria-label="Valuables"
  >
    <header class="flex items-center gap-1">
      <h4 class="mr-auto text-sm font-bold">
        Valuables <span class="text-xs text-gold">tokens</span>
      </h4>
      {#if view?.valuables}
        <button
          type="button"
          class="{BUTTON_CLASSES} border-line"
          onclick={() => marketClicks.act(slotId, { type: 'open-valuables' })}
        >
          Refresh
        </button>
      {/if}
    </header>
    {#if view?.valuables}
      <TraderList
        rows={shownValuablesRows}
        emptyText={valuablesRows.length > 0 ? 'No item matches.' : 'Nothing to list.'}
        isAffordable={isAffordableInValuables}
      />
      <ul class="flex flex-wrap gap-x-2 border-t border-line pt-1" aria-label="You have">
        {#each Object.entries(wallet) as [itemId, count] (itemId)}
          {@const name = currencies.get(Number(itemId))}
          <li class="flex items-center gap-0.5 text-xs tabular-nums" title={name}>
            <GameIcon src={itemIconUrl(Number(itemId))} fallback={Package} size={20} />
            {formatGoldAmount(count)}
          </li>
        {/each}
      </ul>
    {:else}
      <button
        type="button"
        class="{BUTTON_CLASSES} m-auto border-line-strong"
        onclick={() => marketClicks.act(slotId, { type: 'open-valuables' })}
      >
        Show Valuables
      </button>
    {/if}
  </section>
</div>
