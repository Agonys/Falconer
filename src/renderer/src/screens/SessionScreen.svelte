<script lang="ts">
  import type { Character } from '@renderer/types/character';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const MINUTES_PER_HOUR = 60;
  /** Nothing measured yet. */
  const UNKNOWN = '—';

  function formatAmount(value: number | null): string {
    return value === null ? UNKNOWN : formatCompactNumber(value);
  }

  function formatLength(minutes: number | null): string {
    if (minutes === null) return UNKNOWN;

    return `${Math.floor(minutes / MINUTES_PER_HOUR)}h ${minutes % MINUTES_PER_HOUR}m`;
  }

  const statistics = $derived([
    { label: 'XP/h', value: formatAmount(character.experiencePerHour), isLoss: false },
    {
      label: 'Profit/h',
      value: formatAmount(character.profitPerHour),
      isLoss: (character.profitPerHour ?? 0) < 0,
    },
    { label: 'Waste/h', value: formatAmount(character.wastePerHour), isLoss: false },
    { label: 'Session', value: formatLength(character.sessionMinutes), isLoss: false },
  ]);
</script>

<div
  class="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2 @max-[520px]:grid-cols-2 @max-[520px]:gap-1.5"
>
  {#each statistics as statistic (statistic.label)}
    <div
      class="flex flex-col gap-1 rounded-md border border-line bg-surface-raised px-3 py-2.5 @max-[520px]:px-2 @max-[520px]:py-1.5"
    >
      <span class="text-xs text-ink-muted">{statistic.label}</span>
      <span
        class={[
          'text-[22px] font-semibold @max-[520px]:text-base',
          statistic.isLoss && 'text-loss',
        ]}
      >
        {statistic.value}
      </span>
    </div>
  {/each}
</div>
