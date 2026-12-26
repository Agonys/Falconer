<script lang="ts">
  import { characterPortraitUrl } from '@renderer/library/iconUrls';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { untrack } from 'svelte';

  interface Props {
    slotId: string;
    /** Shown while there is no picture: the outfit isn't told yet, or it can't be built. */
    fallback: string;
  }

  let { slotId, fallback }: Props = $props();

  let failedSrc = $state<string | null>(null);

  const outfit = $derived(ownViews.get(slotId, 'sheet')?.outfit ?? null);
  const src = $derived(outfit ? characterPortraitUrl(outfit) : null);

  // A window that loaded again was told the outfit before it listened.
  $effect(() => {
    const id = slotId;
    untrack(() => {
      if (!ownViews.get(id, 'sheet')) ownViews.load(id, 'sheet');
    });
  });
</script>

{#if src && failedSrc !== src}
  <img {src} alt="" class="size-full [image-rendering:pixelated]" onerror={() => (failedSrc = src)} />
{:else}
  {fallback}
{/if}
