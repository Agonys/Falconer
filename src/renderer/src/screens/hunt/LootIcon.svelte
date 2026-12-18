<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { itemNames } from '@renderer/library/itemNames.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { LootRarity } from '@shared/views/HuntSummary';
  import { describeItem } from './describeItem';
  import { placeTooltip } from './placeTooltip';
  import { RARITY_CLASSES } from './rarityClasses';

  interface Props {
    itemId: number;
    rarity: LootRarity;
    /** When the message that listed it said its name. */
    name?: string;
    /** The most one drop gives. */
    max?: number | null;
  }

  let { itemId, rarity, name, max = null }: Props = $props();

  const tooltipId = $props.id();
  const item = $derived(cyclopedia.all?.items[itemId]);
  const shownName = $derived(name ?? item?.name ?? itemNames.get(itemId) ?? `item ${itemId}`);
  const lines = $derived(item ? describeItem(item) : []);
  const prices = $derived(
    [
      { label: 'NPC value', gold: cyclopedia.values.npc[itemId] },
      { label: 'Auction value', gold: cyclopedia.values.auction[itemId] },
    ].filter(({ gold }) => gold !== undefined),
  );
  let tooltip = $state<HTMLDivElement>();

  // In the top layer, so no card or pane clips it.
  function show(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    const pane = anchor.closest('[data-screen-scroll]');
    if (!tooltip || !pane) return;

    tooltip.showPopover();
    const size = tooltip.getBoundingClientRect();
    const { top, left } = placeTooltip(
      anchor.getBoundingClientRect(),
      size,
      pane.getBoundingClientRect(),
    );
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  }

  function hide(): void {
    tooltip?.hidePopover();
  }
</script>

<button
  type="button"
  class={[
    'flex cursor-default rounded-md border bg-surface-sunken p-0.5 hover:bg-surface',
    RARITY_CLASSES[rarity].border,
  ]}
  aria-label={shownName}
  aria-describedby={tooltipId}
  onpointerenter={show}
  onpointerleave={hide}
  onfocus={show}
  onblur={hide}
>
  <GameIcon src={itemIconUrl(itemId)} fallback={Package} />
</button>

<div
  bind:this={tooltip}
  id={tooltipId}
  popover="manual"
  role="tooltip"
  class="pointer-events-none fixed m-0 w-56 rounded-lg border border-line-strong bg-surface-raised p-2.5 text-xs text-ink shadow-lg"
>
  <div class="flex items-center gap-2">
    <GameIcon src={itemIconUrl(itemId)} fallback={Package} />
    <div class="min-w-0">
      <p class="font-bold wrap-break-word">{shownName}</p>
      <p class={['capitalize', RARITY_CLASSES[rarity].text]}>{rarity}</p>
    </div>
  </div>
  {#if max}
    <p class="mt-1.5 text-experience">Up to {max}</p>
  {/if}
  {#if lines.length > 0}
    <ul class="mt-1.5 text-gain">
      {#each lines as line, index (index)}
        <li>{line}</li>
      {/each}
    </ul>
  {/if}
  <dl class="mt-1.5 border-t border-line pt-1.5">
    {#each prices as { label, gold } (label)}
      <div class="flex justify-between gap-2">
        <dt class="text-ink-muted">{label}</dt>
        <dd class="text-gold">{gold?.toLocaleString('en-US')} gp</dd>
      </div>
    {:else}
      <p class="text-ink-muted">No price known</p>
    {/each}
    {#if item && item.weight > 0}
      <div class="flex justify-between gap-2">
        <dt class="text-ink-muted">Weight</dt>
        <dd>{(item.weight / 100).toFixed(2)} oz</dd>
      </div>
    {/if}
  </dl>
</div>
