<script lang="ts">
  import Star from '@lucide/svelte/icons/star';

  interface Props {
    /** 1 to 10. */
    stars: number;
  }

  let { stars }: Props = $props();

  const STAR_COUNT = 10;

  // Coloured by level, as items are by rarity.
  const color = $derived.by(() => {
    if (stars >= 9) return 'text-rarity-very-rare';
    if (stars >= 7) return 'text-rarity-rare';
    if (stars >= 5) return 'text-rarity-semi-rare';
    if (stars >= 3) return 'text-rarity-uncommon';

    return 'text-rarity-common';
  });
</script>

<span class="flex gap-0.5" role="img" aria-label="{stars} of {STAR_COUNT} stars">
  {#each { length: STAR_COUNT }, index}
    <Star
      size={12}
      class={index < stars ? `fill-current ${color}` : 'text-line-strong'}
      aria-hidden="true"
    />
  {/each}
</span>
