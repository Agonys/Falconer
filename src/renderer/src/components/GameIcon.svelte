<script lang="ts">
  import type { Component } from 'svelte';

  interface Props {
    /** A `falconer-icon://` URL; null: the fallback only. */
    src: string | null;
    /** Ours, while the game's picture loads or if it has none. */
    fallback: Component;
    /** Pixels; the game draws at 32, so 32 or 64 stay sharp. */
    size?: number;
  }

  let { src, fallback: Fallback, size = 32 }: Props = $props();

  let failedSrc = $state<string | null>(null);
  let loadedSrc = $state<string | null>(null);
  const showImage = $derived(src !== null && failedSrc !== src);
</script>

<span class="relative grid flex-none place-items-center" style:width="{size}px" style:height="{size}px">
  {#if !showImage || loadedSrc !== src}
    <Fallback size={Math.round(size * 0.45)} class="text-ink-muted" aria-hidden="true" />
  {/if}
  {#if showImage && src}
    <!-- The game's pixel art: never smoothed. -->
    <img
      {src}
      alt=""
      class={['absolute inset-0 size-full [image-rendering:pixelated]', loadedSrc !== src && 'invisible']}
      onload={() => (loadedSrc = src)}
      onerror={() => (failedSrc = src)}
    />
  {/if}
</span>
