<script lang="ts">
  import Star from '@lucide/svelte/icons/star';

  interface Props {
    /** Stars open, up to 3. */
    stars: number;
  }

  let { stars }: Props = $props();

  const STAR_COUNT = 3;
</script>

<span class="flex gap-0.5" role="img" aria-label="{stars} of {STAR_COUNT} stars">
  {#each { length: STAR_COUNT }, index}
    <Star
      size={14}
      class={index < stars ? 'fill-current text-gold' : 'text-line-strong'}
      aria-hidden="true"
    />
  {/each}
</span>
