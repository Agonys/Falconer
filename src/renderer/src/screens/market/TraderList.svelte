<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { TraderRow } from './listTraderRows';

  interface Props {
    rows: TraderRow[];
    /** Said when there is no row. */
    emptyText: string;
    isAffordable: (row: TraderRow) => boolean;
    /** The row whose trade panel is open. */
    pickedId: number | null;
    onPick: (row: TraderRow) => void;
  }

  let { rows, emptyText, isAffordable, pickedId, onPick }: Props = $props();

  function describePrice({ offer, price }: TraderRow): string {
    if (!offer.currency) return `${formatGoldAmount(price)} gp`;

    const extras = offer.extraCosts.map(
      ({ count, name }) => ` + ${formatGoldAmount(count)} × ${name}`,
    );

    return `${formatGoldAmount(price)} × ${offer.currency.name}${extras.join('')}`;
  }
</script>

<div class="@container min-h-0 flex-1 overflow-auto">
  <ul class="grid grid-cols-1 content-start gap-1 @min-[440px]:grid-cols-2">
    {#each rows as row (row.offer.itemId)}
      {@const { offer, count } = row}
      <li class="min-w-0">
        <ItemTooltip
          item={{ itemId: offer.itemId, kindId: offer.itemId, stats: offer.stats }}
          onClick={() => onPick(row)}
          class={[
            'flex w-full items-center gap-2 rounded-md border bg-surface-raised p-1 text-left hover:border-focus',
            offer.itemId === pickedId ? 'border-focus' : 'border-line',
            !isAffordable(row) && 'opacity-50',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <GameIcon src={itemIconUrl(offer.itemId)} fallback={Package} />
          <span class="min-w-0 flex-1">
            <span class="block truncate text-xs">{offer.stats.name}</span>
            <span class="block text-[11px] text-gold">{describePrice(row)}</span>
          </span>
          {#if count}
            <span class="text-xs text-ink-muted tabular-nums">×{count}</span>
          {/if}
        </ItemTooltip>
      </li>
    {:else}
      <li class="text-xs text-ink-muted">{emptyText}</li>
    {/each}
  </ul>
</div>
