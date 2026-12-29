<script lang="ts">
  import type { BestiaryProgress } from '@shared/views/CharacterSheet';

  interface Props {
    progress: BestiaryProgress;
  }

  let { progress }: Props = $props();

  const percent = $derived(
    progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0,
  );
  const bonuses = $derived([
    { label: 'EXP', value: progress.experiencePercent },
    { label: 'DMG', value: progress.damagePercent },
    { label: 'BOSS LOOT', value: progress.bossLootPercent },
  ]);
</script>

<section
  class="flex flex-none flex-col gap-1 rounded-lg border border-line bg-surface-raised px-2 py-1.5"
  aria-label="Bestiary progress"
>
  <p class="flex justify-between gap-2 text-sm font-bold tabular-nums">
    <span>
      {progress.completed} / {progress.total}
      <span class="font-normal text-ink-muted">completed</span>
    </span>
    <span>{percent}%</span>
  </p>
  <div class="h-2 overflow-hidden rounded-full bg-line-strong">
    <div class="h-full bg-focus" style:width="{percent}%"></div>
  </div>
  <ul class="flex flex-wrap gap-x-1 text-xs" aria-label="Bestiary bonus">
    {#each bonuses as { label, value }, index (label)}
      <li class="whitespace-nowrap">
        <strong class={value > 0 ? 'text-gain' : 'text-ink-muted'}>+{value}%</strong>
        <span class="text-ink-muted">{label}{index < bonuses.length - 1 ? ',' : ''}</span>
      </li>
    {/each}
  </ul>
</section>
