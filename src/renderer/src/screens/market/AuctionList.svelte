<script lang="ts">
  import Coins from '@lucide/svelte/icons/coins';
  import Package from '@lucide/svelte/icons/package';
  import Search from '@lucide/svelte/icons/search';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { type AuctionSort, marketPages } from '@renderer/stores/marketPages.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { MarketCatalogView, MarketSummary } from '@shared/views/Market';
  import type { AuctionSelection, TradeSide } from '@shared/workspace/MarketSpots';
  import { untrack } from 'svelte';
  import CategoryPicker from './CategoryPicker.svelte';
  import { FIELD_CLASSES } from './fieldClasses';
  import { listAuctionRows } from './listAuctionRows';
  import { listMarketCategories } from './marketCategories';
  import SegmentedSwitch from './SegmentedSwitch.svelte';

  interface Props {
    characterId: string;
    catalog: MarketCatalogView;
    summary: MarketSummary;
    onSelect: (selected: AuctionSelection) => void;
  }

  let { characterId, catalog, summary, onSelect }: Props = $props();

  const SORTS: { value: AuctionSort; text: string }[] = [
    { value: 'name', text: 'Name' },
    { value: 'level', text: 'Level' },
  ];
  const ROW_CLASSES = 'flex h-8 w-full items-center gap-2 rounded-md border px-1 text-left';
  const ICON_CLASSES =
    'grid size-6 flex-none place-items-center rounded-md border border-line-strong bg-surface';

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);

  const categories = $derived(listMarketCategories(catalog.items));
  const favorites = $derived(workspace.marketFavorites[characterId] ?? []);
  const areCoinsListed = $derived(page.shownItems !== 'favorites' || favorites.includes(null));
  const list = $derived(
    listAuctionRows(catalog.items, summary, catalog.requirements, { ...page, favorites }),
  );

  function showPicked(node: HTMLElement): void {
    node.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  function isSelected(itemId: number | null, tier: number): boolean {
    return page.selected?.itemId === itemId && page.selected.tier === tier;
  }

  function rowClasses(itemId: number | null, tier: number, isStriped = false): string {
    if (isSelected(itemId, tier)) return `${ROW_CLASSES} border-focus bg-line`;

    const stripe = isStriped ? 'bg-surface-raised/70' : '';

    return `${ROW_CLASSES} border-transparent hover:border-line-strong hover:bg-line ${stripe}`;
  }

  function toggleOfferSide(side: TradeSide): void {
    page.offerSide = page.offerSide === side ? null : side;
  }
</script>

<div class="flex min-h-0 flex-1 flex-col gap-1">
  <SearchField
    inputClass="{FIELD_CLASSES} pl-6"
    placeholder="Search items…"
    aria-label="Search items"
    bind:value={page.search}
  >
    {#snippet icon()}
      <Search
        class="pointer-events-none absolute top-2 left-2 text-ink-muted"
        size={12}
        aria-hidden="true"
      />
    {/snippet}
  </SearchField>
  <CategoryPicker
    {categories}
    chosen={page.category}
    onChoose={(category) => {
      page.category = category;
      page.search = '';
    }}
  />
  <SegmentedSwitch
    label="Which items"
    options={[
      { value: 'all', text: 'All' },
      { value: 'owned', text: 'Owned' },
      { value: 'favorites', text: 'Favorites' },
    ]}
    chosen={page.shownItems}
    onChoose={(chosen) => (page.shownItems = chosen)}
  />
  <SegmentedSwitch
    label="With offers"
    options={[
      { value: 'buy', text: 'Buy offers' },
      { value: 'sell', text: 'Sell offers' },
    ]}
    chosen={page.offerSide}
    onChoose={toggleOfferSide}
  />
  <div class="flex items-center gap-2 pt-0.5 text-xs">
    <span class="mr-auto text-ink-muted uppercase">Sort by</span>
    {#each SORTS as { value, text } (value)}
      <button
        type="button"
        class={value === page.sort ? 'font-bold text-ink' : 'text-ink-muted hover:text-ink'}
        aria-pressed={value === page.sort}
        onclick={() => (page.sort = value)}
      >
        {text}
      </button>
    {/each}
  </div>

  <ul {@attach (node) => untrack(() => showPicked(node))} class="flex min-h-0 flex-1 flex-col gap-1 overflow-auto">
    {#if areCoinsListed}
      <li>
        <button
          type="button"
          class={[rowClasses(null, 0), 'text-xs font-bold text-gold']}
          aria-pressed={isSelected(null, 0)}
          onclick={() => onSelect({ itemId: null, tier: 0 })}
        >
          <span class={ICON_CLASSES}><Coins size={16} aria-hidden="true" /></span>Huntera Coins
        </button>
      </li>
    {/if}
    <!-- Every other item, counted past the headings; the coins above are the unstriped first. -->
    {#each list.rows as row, index (`${row.item.itemId}:${row.tier}`)}
      {@const { item, tier } = row}
      {#if row.group}
        <li class="flex-none pt-1 text-[11px] font-bold text-ink-muted uppercase">{row.group}</li>
      {/if}
      <li class="flex-none [content-visibility:auto] [contain-intrinsic-size:auto_2rem]">
        <button
          type="button"
          class={[rowClasses(item.itemId, tier, index % 2 === 0), row.isIdle && 'opacity-50']}
          aria-pressed={isSelected(item.itemId, tier)}
          title={item.stats.name}
          onclick={() => onSelect({ itemId: item.itemId, tier })}
        >
          <span class={ICON_CLASSES}>
            <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={22} />
          </span>
          <span class="min-w-0 flex-1 truncate text-xs">
            {item.stats.name}
            {#if tier > 0}
              <span class="font-bold text-gold" title="Tier {tier}">T{tier}</span>
            {/if}
          </span>
          {#if row.owned > 0}
            <span class="pr-1 text-xs text-gain tabular-nums" title="In your depot or backpack">
              {row.owned}
            </span>
          {/if}
        </button>
      </li>
    {:else}
      {#if page.shownItems === 'favorites' && favorites.length === 0}
        <li class="text-xs text-ink-muted">No favorites yet: star an item.</li>
      {:else if !(page.shownItems === 'favorites' && areCoinsListed)}
        <li class="text-xs text-ink-muted">Nothing matches.</li>
      {/if}
    {/each}
    {#if list.moreCount > 0}
      <li class="py-1 text-xs text-ink-muted">
        {list.moreCount} more: narrow the search or pick a category.
      </li>
    {/if}
  </ul>
</div>
