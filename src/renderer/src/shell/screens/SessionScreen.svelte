<script lang="ts">
  import { formatCompactNumber } from '../formatCompactNumber';
  import type { Character } from '../types';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const MINUTES_PER_HOUR = 60;

  const sessionLength = $derived(
    `${Math.floor(character.sessionMinutes / MINUTES_PER_HOUR)}h ${character.sessionMinutes % MINUTES_PER_HOUR}m`,
  );
  const statistics = $derived([
    { label: 'XP/h', value: formatCompactNumber(character.experiencePerHour), isLoss: false },
    {
      label: 'Profit/h',
      value: formatCompactNumber(character.profitPerHour),
      isLoss: character.profitPerHour < 0,
    },
    { label: 'Waste/h', value: formatCompactNumber(character.wastePerHour), isLoss: false },
    { label: 'Session', value: sessionLength, isLoss: false },
  ]);
</script>

<div class="statistics">
  {#each statistics as statistic (statistic.label)}
    <div class="statistic">
      <span class="label">{statistic.label}</span>
      <span class="value" class:loss={statistic.isLoss}>{statistic.value}</span>
    </div>
  {/each}
</div>

<style>
  .statistics {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px;
  }

  .statistic {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface-raised);
  }

  .label {
    font-size: 12px;
    color: var(--ink-muted);
  }

  .value {
    font-size: 22px;
    font-weight: 600;
  }

  .loss {
    color: var(--loss);
  }

  @container (max-width: 520px) {
    .statistics {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }

    .statistic {
      padding: 6px 8px;
    }

    .value {
      font-size: 16px;
    }
  }
</style>
