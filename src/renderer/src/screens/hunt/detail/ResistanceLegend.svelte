<script lang="ts">
  /** What the colours of the cards' resistances mean. */
  const ENTRIES = [
    { label: 'Resists', dot: 'bg-gain' },
    { label: 'Neutral', dot: 'bg-ink-muted' },
    { label: 'Weak', dot: 'bg-loss' },
  ];
</script>

<ul class="flex gap-3 text-[11px] text-ink-muted" aria-label="Resistance colours">
  {#each ENTRIES as { label, dot } (label)}
    <li class="flex items-center gap-1.5">
      <span class={['size-1.5 rounded-full', dot]} aria-hidden="true"></span>{label}
    </li>
  {/each}
</ul>
