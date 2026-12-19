<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    value: string;
    /** Its part of the whole, 0–100: how far the row fills. */
    percent: number;
    /** Ours in a list with strangers: brighter. */
    isHighlighted?: boolean;
    /** Before the label: an icon, a badge. */
    lead?: Snippet;
    /** The fill's colour, any CSS colour; see-through so the text reads on it. */
    color?: string;
    /** After the label, muted: what kind of source it is. */
    detail?: string;
  }

  let {
    label,
    value,
    percent,
    isHighlighted = true,
    lead,
    color = 'var(--color-mode-regular)',
    detail,
  }: Props = $props();
</script>

<!-- A share of a whole: the row itself fills to it, as the game's hunt report draws it. -->
<div class="relative flex h-9 flex-none items-center gap-2 overflow-hidden rounded bg-surface-raised pr-2 pl-0.5 text-xs">
  <div
    class="absolute inset-y-0 left-0"
    style:width="{Math.max(0, Math.min(100, percent))}%"
    style:background="color-mix(in srgb, {color} 28%, transparent)"
    aria-hidden="true"
  ></div>
  {#if lead}
    <span class="relative flex-none">{@render lead()}</span>
  {/if}
  <span class={['relative min-w-0 flex-1 truncate', isHighlighted ? 'text-ink' : 'text-ink-muted']}>
    {label}{#if detail}<span class="ml-1 text-ink-muted">· {detail}</span>{/if}
  </span>
  <span class="relative flex-none font-mono">
    {value}
    <span class="inline-block w-9 text-right text-ink-muted">{Math.round(percent)}%</span>
  </span>
</div>

