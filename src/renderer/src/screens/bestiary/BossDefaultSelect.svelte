<script lang="ts">
  import type { Boss } from '@shared/views/Bosstiary';
  import { listBossDefaults } from './listBossDefaults';

  interface Props {
    boss: Boss;
    /** The stars just chosen, until the game answers. */
    pendingStars: number | null;
    /** A choice waits for its answer: no other goes out. */
    isLocked: boolean;
    /** The player's choice: one message. */
    onChoose: (stars: number) => void;
  }

  let { boss, pendingStars, isLocked, onChoose }: Props = $props();

  const shownStars = $derived(pendingStars ?? Math.min(boss.defaultStars, boss.stars));
  const hint = $derived(
    boss.stars === 0
      ? `The first star opens at ${boss.nextStarAt ?? 0} kills`
      : 'Stars lit by default on each run of this boss, for better drops. Each run pays for them when it starts',
  );
</script>

<label class="flex max-w-full items-center gap-2 text-xs text-ink-muted" title={hint}>
  Default
  <select
    class="min-w-0 rounded-md border border-line-strong bg-surface p-1 text-xs text-ink disabled:opacity-50"
    aria-label="Default difficulty of {boss.name}"
    disabled={boss.stars === 0 || isLocked}
    value={shownStars}
    onchange={(event) => onChoose(Number(event.currentTarget.value))}
  >
    {#each listBossDefaults(boss) as { stars, label, isOpen } (stars)}
      <option value={stars} disabled={!isOpen}>{label}</option>
    {/each}
  </select>
</label>
