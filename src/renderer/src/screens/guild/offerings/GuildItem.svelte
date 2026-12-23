<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';

  interface Props {
    itemId: number;
    name: string;
    /** On the icon's corner. */
    count?: number;
    /** An altar asks for it today. */
    isAskedFor?: boolean;
    onClick?: () => void;
  }

  let { itemId, name, count, isAskedFor = false, onClick }: Props = $props();

  /** Longer counts don't fit on the icon. */
  const COMPACT_FROM = 100_000;

  const shownCount = $derived.by(() => {
    if (count === undefined) return '';

    return count >= COMPACT_FROM ? formatCompactNumber(count) : String(count);
  });
</script>

<!-- Only creature products get into the guild bank. -->
<ItemTooltip
  item={{
    itemId,
    kindId: itemId,
    name,
    stats: cyclopedia.all?.items[itemId] ?? null,
    npcValue: cyclopedia.values.npc[itemId],
    auctionValue: cyclopedia.values.auction[itemId],
    requirement: cyclopedia.requirements[itemId],
    material: 'creature',
    count,
  }}
  class={[
    'relative flex rounded-md border bg-surface-sunken p-0.5 hover:bg-surface',
    isAskedFor ? 'border-gold' : 'border-line-strong',
    onClick ? 'cursor-pointer' : 'cursor-default',
  ].join(' ')}
  {onClick}
>
  <GameIcon src={itemIconUrl(itemId)} fallback={Package} />
  {#if shownCount}
    <span
      class="absolute right-0.5 bottom-0 text-[10px] font-semibold tabular-nums [text-shadow:0_0_2px_#000,0_0_2px_#000,0_1px_2px_#000]"
    >
      {shownCount}
    </span>
  {/if}
</ItemTooltip>
