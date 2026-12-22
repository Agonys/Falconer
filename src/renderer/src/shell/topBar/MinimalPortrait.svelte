<script lang="ts">
  import { characterPortraitUrl } from '@renderer/library/iconUrls';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { untrack } from 'svelte';

  interface Props {
    slotId: string;
    /** Shown while there is no picture: the outfit isn't told yet, or it can't be built. */
    fallback: string;
  }

  let { slotId, fallback }: Props = $props();

  let failedSrc = $state<string | null>(null);

  const outfit = $derived(characterSheets.get(slotId)?.outfit ?? null);
  const src = $derived(outfit ? characterPortraitUrl(outfit) : null);

  // A window that loaded again was told the outfit before it listened.
  $effect(() => {
    const id = slotId;
    untrack(() => {
      if (!characterSheets.get(id)) characterSheets.load(id);
    });
  });
</script>

{#if src && failedSrc !== src}
  <img {src} alt="" class="size-full [image-rendering:pixelated]" onerror={() => (failedSrc = src)} />
{:else}
  {fallback}
{/if}
