<script lang="ts">
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { Snippet } from 'svelte';
  import { tick } from 'svelte';
  import { claimTooltip } from './claimTooltip';
  import ItemCard from './ItemCard.svelte';
  import { placeTooltip } from './placeTooltip';
  import type { TooltipItem } from './tooltipItem';
  import { getWearer } from './wearerContext';

  interface Props {
    item: TooltipItem;
    /** The hovered button's classes. */
    class: string;
    style?: string;
    /** A right click (or the menu key), where it was. */
    onMenu?: (point: { x: number; y: number }) => void;
    onClick?: () => void;
    children: Snippet;
  }

  let { item, class: buttonClass, style, onMenu, onClick, children }: Props = $props();

  /** How often a shown duration counts down. */
  const CLOCK_MS = 1000;

  const tooltipId = $props.id();
  const readWearer = getWearer();
  const name = $derived(item.name ?? item.stats?.name ?? `item ${item.itemId}`);
  const count = $derived(item.count ?? 1);
  /** A list needs not say the prices: the game gives them for every kind of item. */
  const pricedItem = $derived({
    ...item,
    npcValue: item.npcValue ?? cyclopedia.values.npc[item.itemId],
    auctionValue: item.auctionValue ?? cyclopedia.values.auction[item.itemId],
  });
  let tooltip = $state<HTMLDivElement>();
  /** The button the tooltip is shown for; null: hidden, and its card not built. */
  let anchor = $state.raw<HTMLElement | null>(null);
  let height = $state(0);
  let nowMs = $state(Date.now());

  function place(): void {
    const pane = anchor?.closest('[data-screen-scroll]');
    if (!tooltip || !anchor || !pane) return;

    const { top, left } = placeTooltip(
      anchor.getBoundingClientRect(),
      tooltip.getBoundingClientRect(),
      pane.getBoundingClientRect(),
    );
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  }

  // In the top layer, so no card or pane clips it.
  async function show(event: Event): Promise<void> {
    const button = event.currentTarget as HTMLElement;
    if (!tooltip || !button.closest('[data-screen-scroll]')) return;

    nowMs = Date.now();
    claimTooltip(hide);
    anchor = button;
    tooltip.showPopover();
    await tick();
    place();
  }

  function hide(): void {
    anchor = null;
    tooltip?.hidePopover();
  }

  // Focus also comes back by itself, to an item clicked before: after another window or view, or
  // from its menu. Only the keyboard's focus shows the tooltip.
  function showByKeyboard(event: FocusEvent): void {
    if ((event.currentTarget as HTMLElement).matches(':focus-visible')) show(event);
  }

  // The pointer can leave with the window, without a word to the button.
  $effect(() => {
    if (!anchor) return;

    window.addEventListener('blur', hide);

    return () => window.removeEventListener('blur', hide);
  });

  // The card grows when its description comes.
  $effect(() => {
    if (anchor && height > 0) place();
  });

  $effect(() => {
    if (!anchor || !item.isRunningDown) return;

    const clock = setInterval(() => {
      nowMs = Date.now();
    }, CLOCK_MS);

    return () => clearInterval(clock);
  });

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
  aria-label={count > 1 ? `${count} × ${name}` : name}
  aria-describedby={tooltipId}
  onpointerenter={show}
  onpointerleave={hide}
  onfocus={showByKeyboard}
  onblur={hide}
  onclick={() => {
    if (!onClick) return;

    hide();
    onClick();
  }}
  oncontextmenu={openMenu}
>
  {@render children()}
</button>

<div
  bind:this={tooltip}
  bind:offsetHeight={height}
  id={tooltipId}
  popover="manual"
  role="tooltip"
  class="pointer-events-none fixed m-0 w-72 overflow-hidden rounded-[10px] border border-line-strong bg-surface-raised p-0 text-xs text-ink tabular-nums shadow-lg"
>
  {#if anchor}
    <ItemCard item={pricedItem} {name} wearer={readWearer?.() ?? null} {nowMs} />
  {/if}
</div>
