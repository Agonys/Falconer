<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemStats } from '@shared/views/Cyclopedia';
  import type { LootRarity } from '@shared/views/HuntSummary';
  import type { Snippet } from 'svelte';
  import { describeItem } from './describeItem';
  import { MATERIALS } from './materials';
  import { placeTooltip } from './placeTooltip';

  interface Props {
    itemId: number;
    name: string;
    /** null: nothing known of what it does. */
    stats: ItemStats | null;
    npcValue: number | undefined;
    auctionValue: number | undefined;
    /** Only where a list says it (hunt loot). */
    rarity?: LootRarity;
    /** Only where the item's lists were told (what is carried). */
    material?: SheetItem['material'];
    /** The most one drop gives. */
    max?: number | null;
    /** The hovered button's classes. */
    class: string;
    style?: string;
    /** A right click (or the menu key), where it was. */
    onMenu?: (point: { x: number; y: number }) => void;
    children: Snippet;
  }

  let {
    itemId,
    name,
    stats,
    npcValue,
    auctionValue,
    rarity,
    material,
    max = null,
    class: buttonClass,
    style,
    onMenu,
    children,
  }: Props = $props();

  const tooltipId = $props.id();
  const lines = $derived(stats ? describeItem(stats) : []);
  const prices = $derived(
    [
      { label: 'NPC value', gold: npcValue },
      { label: 'Auction value', gold: auctionValue },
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

  function openMenu(event: MouseEvent): void {
    if (!onMenu) return;

    event.preventDefault();
    hide();
    // The menu key has no pointer to go by.
    const { left, bottom } = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const isPointer = event.detail !== 0 || event.button === 2;
    onMenu(isPointer ? { x: event.clientX, y: event.clientY } : { x: left, y: bottom });
  }
</script>

<button
  type="button"
  class={buttonClass}
  {style}
  aria-label={name}
  aria-describedby={tooltipId}
  onpointerenter={show}
  onpointerleave={hide}
  onfocus={show}
  onblur={hide}
  oncontextmenu={openMenu}
>
  {@render children()}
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
      <p class="font-bold wrap-break-word">{name}</p>
      {#if rarity}
        <p class={['capitalize', RARITY_CLASSES[rarity].text]}>{rarity}</p>
      {/if}
    </div>
  </div>
  {#if material}
    <p class={['mt-1.5 font-bold', MATERIALS[material].classes]}>{MATERIALS[material].label}</p>
  {/if}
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
    {#if stats && stats.weight > 0}
      <div class="flex justify-between gap-2">
        <dt class="text-ink-muted">Weight</dt>
        <dd>{(stats.weight / 100).toFixed(2)} oz</dd>
      </div>
    {/if}
  </dl>
</div>
