<script lang="ts">
  import UserRound from '@lucide/svelte/icons/user-round';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { characterIconUrl } from '@renderer/library/iconUrls';
  import type { CharacterSheet } from '@shared/views/CharacterSheet';

  interface Props {
    name: string;
    outfit: CharacterSheet['outfit'];
  }

  let { name, outfit }: Props = $props();

  let isWalking = $state(false);
  let isMounted = $state(false);

  const hasMount = $derived(outfit !== null && outfit.mountId !== null);
  const src = $derived(
    outfit ? characterIconUrl(outfit, isWalking, isMounted && hasMount) : null,
  );
  const toggles = $derived([
    { text: 'Walk', isOn: isWalking, toggle: () => (isWalking = !isWalking) },
    ...(hasMount
      ? [{ text: 'Mount', isOn: isMounted, toggle: () => (isMounted = !isMounted) }]
      : []),
  ]);
</script>

<figure class="flex flex-none flex-col items-center gap-1" aria-label="{name}'s picture">
  <GameIcon {src} fallback={UserRound} size={96} />
  <div class="flex gap-1">
    {#each toggles as { text, isOn, toggle } (text)}
      <button
        type="button"
        class={[
          'rounded-md border px-2 py-0.5 text-xs hover:border-focus',
          isOn ? 'border-line-strong bg-line text-ink' : 'border-line text-ink-muted',
        ]}
        aria-pressed={isOn}
        onclick={toggle}
      >
        {text}
      </button>
    {/each}
  </div>
</figure>
