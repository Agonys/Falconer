<script lang="ts">
  interface Props {
    npcValue: number | undefined;
    auctionValue: number | undefined;
    /** Hundredths of an ounce, the whole stack's; 0: not said. */
    weight: number;
  }

  let { npcValue, auctionValue, weight }: Props = $props();

  const prices = $derived(
    [
      { label: 'NPC', gold: npcValue },
      { label: 'Auction', gold: auctionValue },
    ].filter(({ gold }) => gold !== undefined),
  );
  /** The one to sell for: coloured; equal prices both are. */
  const highest = $derived(Math.max(...prices.map(({ gold }) => gold ?? 0)));
</script>

<footer class="flex items-end justify-between gap-2.5 border-t border-line bg-surface-footer px-3 py-2">
  <div class="grid grid-cols-[auto_auto_auto] items-center gap-x-1.5">
    {#each prices as { label, gold } (label)}
      <span class="size-2 rounded-full border-2 border-gold/60 bg-gold" aria-hidden="true"></span>
      <span class={['text-right', gold === highest ? 'text-gold' : 'text-ink']}>{gold?.toLocaleString('en-US')}</span>
      <span class="text-ink-muted">{label}</span>
    {/each}
  </div>
  {#if weight > 0}
    <p class="ml-auto whitespace-nowrap text-ink-muted">{(weight / 100).toFixed(2)} oz</p>
  {/if}
</footer>
