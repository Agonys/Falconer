<script lang="ts" module>
  import type { ImbuingCost } from './buildImbuingBill';

  export interface ImbuingSummaryFacts {
    itemId: number;
    itemName: string;
    /** From 0. */
    slot: number;
    imbuementId: string;
    imbuementName: string;
    hours: number;
    /** Hours on top of what the slot holds. */
    isAdding: boolean;
    price: number;
    costs: ImbuingCost[];
    useGoldTokens: boolean;
    successPercent: number;
  }
</script>

<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { imbuementIconUrl, itemIconUrl } from '@renderer/library/iconUrls';

  let {
    itemId,
    itemName,
    slot,
    imbuementId,
    imbuementName,
    hours,
    isAdding,
    price,
    costs,
    useGoldTokens,
    successPercent,
  }: ImbuingSummaryFacts = $props();

  const CELL_CLASSES = 'grid flex-none place-items-center rounded-sm border border-line bg-surface-sunken';
  const ROW_CLASSES = 'flex min-h-11 items-center justify-between gap-2 px-2 py-1';
  const isCertain = $derived(successPercent >= 100);
</script>

<!-- The imbuement going into the item. -->
<div class="grid grid-cols-[1fr_auto_1fr] items-start gap-1 text-center">
  <div class="flex min-w-0 flex-col items-center">
    <span class={[CELL_CLASSES, 'size-14']}>
      <GameIcon src={itemIconUrl(itemId)} fallback={Package} size={32} />
    </span>
    <span class="mt-1 first-letter:uppercase">{itemName}</span>
    <span class="text-[11px] text-ink-muted">slot {slot + 1}</span>
  </div>
  <span class="mt-5 text-lg leading-none text-ink-muted" aria-hidden="true">‹</span>
  <div class="flex min-w-0 flex-col items-center">
    <span class={[CELL_CLASSES, 'size-14']}>
      <GameIcon src={imbuementIconUrl(imbuementId)} fallback={Gem} size={32} />
    </span>
    <span
      class="relative -mt-2.5 rounded-full border border-line-strong bg-surface-raised px-1.5 font-mono text-[10px] leading-3.5"
    >
      {isAdding ? '+' : ''}{hours}h
    </span>
    <span class="mt-1">{imbuementName}</span>
  </div>
</div>

<dl class="divide-y divide-line rounded border border-line bg-surface">
  <div class={ROW_CLASSES}>
    <dt class="text-ink-muted">Gold</dt>
    <dd class="flex items-center gap-1.5">
      <b class="font-mono text-gold">{price.toLocaleString()}</b>
      <span class="size-2 rounded-full border-2 border-gold/60 bg-gold" aria-hidden="true"></span>
    </dd>
  </div>
  <div class={ROW_CLASSES}>
    <dt class="text-ink-muted">{useGoldTokens ? 'Tokens' : 'Materials'}</dt>
    <dd class="flex gap-1">
      {#each costs as cost (cost.itemId)}
        <span class={[CELL_CLASSES, 'relative size-9']} title="{cost.need} × {cost.name}">
          <GameIcon src={itemIconUrl(cost.itemId)} fallback={Package} size={32} />
          <span class="absolute right-0.5 bottom-0 font-mono text-[10px] leading-3 [text-shadow:0_0_2px_black]">
            {cost.need}
          </span>
          <span class="sr-only">{cost.name}</span>
        </span>
      {/each}
    </dd>
  </div>
  <div class={ROW_CLASSES}>
    <dt class="text-ink-muted">Success chance</dt>
    <dd class={['font-bold', isCertain ? 'text-gain' : 'text-loss']}>{successPercent}%</dd>
  </div>
</dl>

{#if !isCertain}
  <p class="text-center text-[11px] text-loss">A failed attempt still consumes what you pay.</p>
{/if}
