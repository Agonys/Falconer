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
    { label: 'experience', value: progress.experiencePercent },
    { label: 'damage', value: progress.damagePercent },
    { label: 'boss loot', value: progress.bossLootPercent },
  ]);
</script>

<section
  class="flex min-w-60 flex-1 flex-wrap items-center gap-x-6 gap-y-1 rounded-lg border border-line bg-surface-raised px-3 py-1.5"
  aria-label="Bestiary progress"
>
  <div class="flex min-w-48 flex-1 flex-col gap-1">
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
  </div>
  <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Bestiary bonus">
    {#each bonuses as { label, value } (label)}
      <li>
        <strong class={value > 0 ? 'text-gain' : 'text-ink-muted'}>+{value}%</strong>
        <span class="text-ink-muted">{label}</span>
      </li>
    {/each}
  </ul>
</section>
