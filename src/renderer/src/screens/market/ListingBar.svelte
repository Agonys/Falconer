<script lang="ts">
  import Coins from '@lucide/svelte/icons/coins';
  import Package from '@lucide/svelte/icons/package';
  import Star from '@lucide/svelte/icons/star';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { describeCompactStats } from './describeCompactStats';
  import { findOwned } from './findOwned';
  import ItemStatLine from './ItemStatLine.svelte';
  import { nameMarketCategory } from './marketCategories';
  import { nameListing } from './nameListing';
  import SegmentedSwitch from './SegmentedSwitch.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  // svelte-ignore state_referenced_locally -- the screen is built anew for another character
  const page = marketPages.ensure(characterId);

  const market = $derived(ownViews.get(slotId, 'market'));
  const catalog = $derived(ownViews.get(slotId, 'marketCatalog'));
  /** The picked item is what the offers are about, not the listings or the history. */
  const selected = $derived(page.listingTab === 'offers' ? page.selected : null);
  const isFavorite = $derived(
    selected !== null &&
      (workspace.marketFavorites[characterId] ?? []).includes(selected.itemId),
  );
  const favoriteLabel = $derived(isFavorite ? 'Remove from favorites' : 'Add to favorites');
  const item = $derived(catalog?.items.find(({ itemId }) => itemId === selected?.itemId));
  const name = $derived(
    selected &&
      nameListing(new Map(item ? [[item.itemId, item]] : []), selected.itemId, selected.tier),
  );
  const owned = $derived(
    selected && market?.summary ? findOwned(selected, market.summary, market.coins) : null,
  );
  const ownedText = $derived(owned === null ? null : formatGoldAmount(owned));
  const about = $derived(
    item
      ? `${nameMarketCategory(item.category)} · ${(item.stats.weight / 100).toFixed(2)} oz`
      : '',
  );
  /** None for the coins, or an item with nothing to say. */
  const stats = $derived(
    item && selected
      ? describeCompactStats(item.stats, selected.tier, catalog?.requirements[item.itemId])
      : [],
  );
</script>

<!-- The line over the offers, the listings and the history: it stays with nothing picked. -->
<div class="@container flex min-h-8 flex-none items-center gap-2">
  {#if selected}
    <button
      type="button"
      class="flex-none text-xs text-ink-muted hover:text-ink @min-[560px]/market:hidden"
      aria-label="All items"
      onclick={() => marketPages.deselect(characterId)}
    >
      ‹ Back
    </button>
    <span class="grid size-7 flex-none place-items-center rounded-md border border-line-strong">
      {#if selected.itemId === null}
        <Coins class="text-gold" size={18} aria-hidden="true" />
      {:else if item && catalog}
        <ItemTooltip
          item={{
            itemId: item.itemId,
            kindId: item.itemId,
            stats: item.stats,
            tier: selected.tier || undefined,
            requirement: catalog.requirements[item.itemId],
          }}
          class="flex cursor-default"
        >
          <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={24} />
        </ItemTooltip>
      {:else}
        <Package class="text-ink-muted" size={16} aria-hidden="true" />
      {/if}
    </span>
    <div class="min-w-0 leading-tight">
      <p class="truncate text-sm font-bold">{name}</p>
      <p class="truncate text-xs text-ink-muted">
        {about}
        <!-- Under the name in a narrow line, beside the tabs in a wide one. -->
        {#if ownedText !== null}
          <span class="@min-[520px]:hidden">· You own <span class="text-gain">{ownedText}</span></span>
        {/if}
      </p>
    </div>
    <button
      type="button"
      class={[
        'grid size-7 flex-none place-items-center rounded-md hover:bg-line',
        isFavorite ? 'text-gold' : 'text-ink-muted hover:text-ink',
      ]}
      aria-label={favoriteLabel}
      aria-pressed={isFavorite}
      title={favoriteLabel}
      onclick={() => marketPages.toggleFavorite(characterId, selected.itemId)}
    >
      <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  {/if}
  <div class="ml-auto flex flex-none items-center gap-3">
    {#if ownedText !== null}
      <span class="hidden text-xs text-ink-muted @min-[520px]:inline">
        You own <span class="text-gain">{ownedText}</span>
      </span>
    {/if}
    <SegmentedSwitch
      label="Auction"
      options={[
        { value: 'offers', text: 'Offers' },
        { value: 'mine', text: 'My listings' },
        { value: 'history', text: 'History' },
      ]}
      chosen={page.listingTab}
      onChoose={(listingTab) => marketPages.chooseListing(characterId, slotId, listingTab)}
    />
  </div>
</div>
{#if stats.length > 0}
  <ItemStatLine {stats} />
{/if}
