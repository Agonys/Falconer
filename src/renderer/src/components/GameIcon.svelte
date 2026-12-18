<script lang="ts" module>
  /** Pictures that loaded once this run: drawn again at once, without the fallback first. */
  const seenSrcs = new Set<string>();
</script>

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
  const isLoaded = $derived(src !== null && (loadedSrc === src || seenSrcs.has(src)));

  function markLoaded(): void {
    if (!src) return;

    seenSrcs.add(src);
    loadedSrc = src;
  }
</script>

<span class="relative grid flex-none place-items-center" style:width="{size}px" style:height="{size}px">
  {#if !showImage || !isLoaded}
    <Fallback size={Math.round(size * 0.45)} class="text-ink-muted" aria-hidden="true" />
  {/if}
  {#if showImage && src}
    <!-- The game's pixel art: never smoothed. -->
    <img
      {src}
      alt=""
      class={['absolute inset-0 size-full [image-rendering:pixelated]', !isLoaded && 'invisible']}
      decoding="sync"
      onload={markLoaded}
      onerror={() => (failedSrc = src)}
    />
  {/if}
</span>
