<script lang="ts">
  import { placeTooltip } from '@renderer/components/itemTooltip/placeTooltip';
  import { tick } from 'svelte';
  import type { SlotDescription } from './describeSlot';

  interface Props {
    id: string;
    /** The button it is shown for; null: hidden. */
    anchor: HTMLElement | null;
    content: SlotDescription | null;
  }

  let { id, anchor, content }: Props = $props();

  let tooltip = $state<HTMLDivElement>();

  // In the top layer, so no pane clips it. Placed again as its text changes.
  $effect(() => {
    const shown = tooltip;
    const button = anchor;
    const pane = button?.closest('[data-screen-scroll]');
    if (!shown || !button || !pane || !content) return;

    shown.showPopover();
    tick().then(() => {
      if (!shown.matches(':popover-open')) return;

      const { top, left } = placeTooltip(
        button.getBoundingClientRect(),
        shown.getBoundingClientRect(),
        pane.getBoundingClientRect(),
      );
      shown.style.top = `${top}px`;
      shown.style.left = `${left}px`;
    });

    return () => shown.hidePopover();
  });
</script>

<div
  bind:this={tooltip}
  {id}
  popover="manual"
  role="tooltip"
  class="pointer-events-none fixed m-0 w-max max-w-52 rounded-md border border-line-strong bg-surface-raised px-2 py-1 text-[11px] leading-snug text-ink tabular-nums shadow-lg"
>
  {#if content}
    <p class="flex items-center justify-between gap-2 font-semibold">
      {content.name}
      {#if content.isOff}<span class="text-loss">Off</span>{/if}
    </p>
    {#each content.conditions as condition, index (index)}
      <p class="text-ink-muted">{condition}</p>
    {/each}
    {#if content.blockedBy}<p class="text-gold">{content.blockedBy}</p>{/if}
  {/if}
</div>
