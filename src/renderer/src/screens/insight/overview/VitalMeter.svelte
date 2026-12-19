<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    value: string;
    /** Small, after the label. */
    badge?: string | null;
    /** Running low: the value turns red. */
    isLow?: boolean;
    /** What the value is. */
    title?: string;
    /** The bar. */
    children: Snippet;
  }

  let { label, value, badge = null, isLow = false, title, children }: Props = $props();
</script>

<!-- A card's bar with its name and value above it. -->
<div class="flex min-w-0 flex-col gap-0.5" {title}>
  <div class="flex items-baseline justify-between gap-1 text-[11px]">
    <span class="truncate font-bold text-ink capitalize mb-0.5">
      {label}{#if badge}<span class="ml-1 text-[11px] text-[color-mix(in_srgb,var(--color-twitch)_60%,white)]">{badge}</span>{/if}
    </span>
    <span class={['flex-none font-mono', isLow ? 'text-loss' : 'text-ink']}>{value}</span>
  </div>
  {@render children()}
</div>
