<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import ItemTooltip from '@renderer/components/itemTooltip/ItemTooltip.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { lootColors } from '@renderer/stores/lootColors.svelte';
  import { getLootColorShadow } from '@shared/lootColors/getLootColorShadow';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import { findItemLootColor } from './findItemLootColor';

  interface Props {
    item: SheetItem | null;
    /** What an empty cell is for (`helmet`), said on hover. */
    emptyLabel?: string;
    /** A right click on the item; absent: it has no menu here. */
    onMenu?: (item: SheetItem, point: { x: number; y: number }) => void;
  }

  let { item, emptyLabel, onMenu }: Props = $props();

  /** Settings → Loot's colour for what it's worth; null: none. */
  const lootColor = $derived(item ? findItemLootColor(item, lootColors.settings) : null);

  /** One 40×40 cell, as the game's inventory has them. */
  const CELL_CLASSES =
    'relative grid size-10 flex-none place-items-center rounded-sm border border-line bg-surface-sunken';
</script>

{#if item}
  <ItemTooltip
    itemId={item.itemId}
    name={item.count > 1 ? `${item.count} × ${item.stats.name}` : item.stats.name}
    stats={item.stats}
    material={item.material}
    npcValue={item.npcValue}
    auctionValue={item.auctionValue}
    class="{CELL_CLASSES} cursor-default hover:border-focus"
    style={lootColor
      ? `border-color: ${lootColor}; box-shadow: ${getLootColorShadow(lootColor)}`
      : undefined}
    onMenu={onMenu && ((point) => onMenu(item, point))}
  >
    <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={32} />
    {#if item.tier}
      <span
        class="absolute top-px right-px h-3 min-w-3 rounded-sm border border-gold/70 bg-black/75 px-px text-center text-[9px] leading-2.5 font-bold text-gold"
        title="Tier {item.tier}"
      >
        {item.tier}
      </span>
    {/if}
    {#if item.count > 1}
      <span
        class={[
          'absolute right-0.5 font-mono text-[10px] leading-3 [text-shadow:0_0_2px_black]',
          item.durationLeft === undefined ? 'bottom-0' : 'bottom-1',
        ]}
      >
        {item.count}
      </span>
    {/if}
    {#if item.durationLeft !== undefined}
      <span
        class="absolute inset-x-0.5 bottom-px h-0.75 overflow-hidden rounded-sm bg-black/55"
        aria-hidden="true"
      >
        <span class="block h-full bg-ink" style:width="{item.durationLeft * 100}%"></span>
      </span>
    {/if}
  </ItemTooltip>
{:else}
  <div class={CELL_CLASSES} title={emptyLabel} role="img" aria-label={emptyLabel ?? 'empty'}></div>
{/if}
