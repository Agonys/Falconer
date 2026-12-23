<script lang="ts">
  import UserRound from '@lucide/svelte/icons/user-round';
  import { characterIconUrl } from '@renderer/library/iconUrls';
  import type { CharacterSheet } from '@shared/views/CharacterSheet';

  interface Props {
    name: string;
    outfit: CharacterSheet['outfit'];
    /** The static layout: a box of one size, and "Mount" there without a mount too. */
    isFramed?: boolean;
  }

  let { name, outfit, isFramed = false }: Props = $props();

  let isWalking = $state(false);
  let isMounted = $state(false);
  let failedSrc = $state<string | null>(null);

  const hasMount = $derived(outfit !== null && outfit.mountId !== null);
  const src = $derived(
    outfit ? characterIconUrl(outfit, isWalking, isMounted && hasMount) : null,
  );
  const toggles = $derived([
    { text: 'Walk', isOn: isWalking, toggle: () => (isWalking = !isWalking) },
    ...(hasMount || isFramed
      ? [{ text: 'Mount', isOn: isMounted, toggle: () => (isMounted = !isMounted) }]
      : []),
  ]);
</script>

<figure class="flex flex-none flex-col items-center gap-1" aria-label="{name}'s picture">
  <!--
    Twice the game's pixels, never smoothed. Its own shape, so no empty room around it; the last
    picture stays while the next one loads.
  -->
  <div class={isFramed ? 'grid size-32 place-items-center overflow-hidden' : 'contents'}>
    {#if src && failedSrc !== src}
      <img
        {src}
        alt=""
        class={[
          '[image-rendering:pixelated] [zoom:2]',
          isFramed && 'max-h-full max-w-full object-contain',
        ]}
        onerror={() => (failedSrc = src)}
      />
    {:else}
      <span class="grid size-24 place-items-center">
        <UserRound size={43} class="text-ink-muted" aria-hidden="true" />
      </span>
    {/if}
  </div>
  <div class="flex gap-1">
    {#each toggles as { text, isOn, toggle } (text)}
      <button
        type="button"
        class={[
          'rounded-md border px-2 py-0.5 text-xs enabled:hover:border-focus disabled:opacity-40',
          isOn ? 'border-line-strong bg-line text-ink' : 'border-line text-ink-muted',
        ]}
        disabled={text === 'Mount' && !hasMount}
        aria-pressed={isOn}
        onclick={toggle}
      >
        {text}
      </button>
    {/each}
  </div>
</figure>
