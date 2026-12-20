<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import type { SheetItem } from '@shared/views/CharacterSheet';

  interface Props {
    item: SheetItem | null;
    /** What an empty cell is for (`helmet`), said on hover. */
    emptyLabel?: string;
  }

  let { item, emptyLabel }: Props = $props();

  /** One 40×40 cell, as the game's inventory has them. */
  const CELL_CLASSES =
    'relative grid size-10 flex-none place-items-center rounded-sm border border-line bg-surface-sunken';
</script>

{#if item}
  <ItemTooltip
    itemId={item.itemId}
    name={item.count > 1 ? `${item.count} × ${item.stats.name}` : item.stats.name}
    stats={item.stats}
    npcValue={item.npcValue}
    auctionValue={item.auctionValue}
    class="{CELL_CLASSES} cursor-default hover:border-focus"
  >
    <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={32} />
    {#if item.count > 1}
      <span
        class="absolute right-0.5 bottom-0 font-mono text-[10px] leading-3 [text-shadow:0_0_2px_black]"
      >
        {item.count}
      </span>
    {/if}
  </ItemTooltip>
{:else}
  <div class={CELL_CLASSES} title={emptyLabel} role="img" aria-label={emptyLabel ?? 'empty'}></div>
{/if}
