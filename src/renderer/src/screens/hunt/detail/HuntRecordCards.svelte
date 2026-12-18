<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    bests: HuntSummary['bests'];
  }

  let { bests }: Props = $props();

  const cards = $derived(
    [
      { label: 'Solo record', record: bests.solo },
      { label: 'Party record', record: bests.party },
    ].flatMap(({ label, record }) => {
      if (!record) return [];

      const { experiencePerHour, balancePerHour } = record;

      return [
        { label, value: experiencePerHour, unit: 'XP/h', color: 'text-ink' },
        {
          label,
          value: balancePerHour,
          unit: 'gp/h',
          color: balancePerHour < 0 ? 'text-loss' : 'text-gold',
        },
      ];
    }),
  );
</script>

<ul class="flex flex-wrap gap-2" aria-label="Your records">
  {#each cards as { label, value, unit, color } (`${label} ${unit}`)}
    <li class="min-w-32 rounded-lg border border-line bg-surface-raised px-4 py-2.5">
      <p class="text-[11px] tracking-wide text-ink-muted uppercase">{label}</p>
      <p class={['whitespace-nowrap', color]}>
        <span class="text-lg font-bold">{formatCompactNumber(value)}</span>
        <span class="text-xs opacity-60">{unit}</span>
      </p>
    </li>
  {:else}
    <li class="text-xs text-ink-muted">No record yet</li>
  {/each}
</ul>
