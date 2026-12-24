<script lang="ts">
  import BossPicture from '@renderer/screens/bestiary/BossPicture.svelte';
  import type { DailyBoss } from '@shared/views/DailyBosses';
  import { formatTimeLeft } from './formatTimeLeft';

  interface Props {
    boss: DailyBoss;
    remainingMs: number;
    onSee: () => void;
  }

  let { boss, remainingMs, onSee }: Props = $props();
</script>

<section class="flex flex-none items-center gap-3 rounded-lg border border-gold bg-surface-raised p-3">
  <BossPicture {boss} size={64} />
  <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
    <div>
      <p class="text-xs font-bold tracking-wider text-gold uppercase">Today's boosted boss</p>
      <h4 class="text-lg font-bold text-gold @max-[520px]:text-base">{boss.name}</h4>
    </div>
    <div class="flex items-center gap-3">
      <p class="text-sm text-gold tabular-nums">Ends in {formatTimeLeft(remainingMs)}</p>
      <button
        type="button"
        class="h-8 rounded-md border border-gold bg-surface px-3 text-xs font-semibold hover:bg-surface-sunken"
        onclick={onSee}
      >
        See boss
      </button>
    </div>
  </div>
</section>
