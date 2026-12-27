<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import { marketClicks } from '@renderer/clicks/marketClicks';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { marketRequests } from '@renderer/stores/marketRequests.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { TraderTrade } from '@shared/views/Market';
  import type { TradeSide } from '@shared/workspace/MarketSpots';
  import { FIELD_CLASSES } from './fieldClasses';
  import { findMaxTraded } from './findMaxTraded';
  import {
    filterTraderRows,
    listTradable,
    listTraderCategories,
    sortByCategory,
    type TraderRow,
  } from './listTraderRows';
  import MarketLoading from './MarketLoading.svelte';
  import TradePanel from './TradePanel.svelte';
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

  const isInCity = $derived(workspace.inGame[slotId]?.isInCity ?? false);

  interface Pick {
    type: TraderTrade['type'];
    itemId: number;
  }

  /** The one trade panel open; its `type` holds the side, so switching sides closes it. */
  let picked = $state.raw<Pick | null>(null);
  const shopType = $derived<TraderTrade['type']>(page.side === 'buy' ? 'shop-buy' : 'shop-sell');

  /** Gone from the list (all sold): its panel goes with it. */
  function findPicked(type: TraderTrade['type'], rows: TraderRow[]): TraderRow | null {
    if (picked?.type !== type) return null;

    return rows.find(({ offer }) => offer.itemId === picked?.itemId) ?? null;
  }

  const pickedInShop = $derived(findPicked(shopType, shopRows));
  const pickedInValuables = $derived(findPicked('valuables-buy', valuablesRows));

  function pick(type: TraderTrade['type'], { offer }: TraderRow): void {
    const isOpen = picked?.type === type && picked.itemId === offer.itemId;
    picked = isOpen ? null : { type, itemId: offer.itemId };
  }

  /** The panel closes, so one confirmation sends one message. */
  function confirm(trade: TraderTrade): void {
    picked = null;
    marketClicks.trade(slotId, trade);
  }

  /** Whether the character can pay for one; only what is known can dim a row. */
  function isAffordable(type: TraderTrade['type'], row: TraderRow): boolean {
    return type === 'shop-sell' || findMaxTraded(type, row, view?.gold ?? null, wallet) !== 0;
  }
</script>

{#snippet dock(type: TraderTrade['type'], row: TraderRow)}
  <div class="max-h-full flex-none overflow-auto border-t border-focus pt-1.5">
    {#key `${type}-${row.offer.itemId}`}
      <TradePanel
        {type}
        {row}
        max={findMaxTraded(type, row, view?.gold ?? null, wallet)}
        {isInCity}
        onConfirm={confirm}
        onCancel={() => (picked = null)}
      />
    {/key}
  </div>
{/snippet}

<div class="flex flex-wrap items-center gap-2">
  <SearchField
    class="min-w-0 flex-1 basis-32"
    inputClass={FIELD_CLASSES}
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
    class={[
      'flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-line-strong p-2',
      // Room for the list above an open trade panel.
      pickedInShop ? 'min-h-64' : 'min-h-32',
    ]}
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
        isAffordable={(row) => isAffordable(shopType, row)}
        pickedId={pickedInShop?.offer.itemId ?? null}
        onPick={(row) => pick(shopType, row)}
      />
      {#if pickedInShop}
        {@render dock(shopType, pickedInShop)}
      {/if}
    {:else}
      <MarketLoading {slotId} action={{ type: 'open-shop' }} />
    {/if}
  </section>

  <section
    class={[
      'flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border border-gold/50 p-2',
      // Room for the list above an open trade panel.
      pickedInValuables ? 'min-h-64' : 'min-h-32',
    ]}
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
          onclick={() => marketRequests.send(slotId, { type: 'open-valuables' })}
        >
          Refresh
        </button>
      {/if}
    </header>
    {#if view?.valuables}
      <TraderList
        rows={shownValuablesRows}
        emptyText={valuablesRows.length > 0 ? 'No item matches.' : 'Nothing to list.'}
        isAffordable={(row) => isAffordable('valuables-buy', row)}
        pickedId={pickedInValuables?.offer.itemId ?? null}
        onPick={(row) => pick('valuables-buy', row)}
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
      {#if pickedInValuables}
        {@render dock('valuables-buy', pickedInValuables)}
      {/if}
    {:else}
      <MarketLoading {slotId} action={{ type: 'open-valuables' }} />
    {/if}
  </section>
</div>
