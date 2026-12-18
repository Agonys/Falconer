<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    bests: HuntSummary['bests'];
  }

  let { bests }: Props = $props();

  const records = $derived(
    [
      { label: 'Solo', record: bests.solo },
      { label: 'Party', record: bests.party },
    ].flatMap(({ label, record }) => (record ? [{ label, ...record }] : [])),
  );
</script>

<div class="flex flex-col gap-1 text-xs">
  {#each records as { label, experiencePerHour, balancePerHour } (label)}
    <p class="grid grid-cols-[3rem_1fr_1fr] gap-2 whitespace-nowrap">
      <span class="text-ink-muted">{label}</span>
      <span class="text-right">{formatCompactNumber(experiencePerHour)} XP/h</span>
      <span class={['text-right', balancePerHour < 0 ? 'text-loss' : 'text-gold']}>
        {formatCompactNumber(balancePerHour)} gp/h
      </span>
    </p>
  {:else}
    <p class="text-ink-muted">No record yet</p>
  {/each}
</div>
