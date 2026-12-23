<script lang="ts">
  import type { Boss } from '@shared/views/Bosstiary';
  import BossDefaultSelect from './BossDefaultSelect.svelte';
  import BossPicture from './BossPicture.svelte';
  import BossStars from './BossStars.svelte';
  import { describeNextStar } from './describeNextStar';

  interface Props {
    boss: Boss;
    pendingStars: number | null;
    isLocked: boolean;
    onChoose: (stars: number) => void;
  }

  let { boss, pendingStars, isLocked, onChoose }: Props = $props();
</script>

<li
  class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-surface-raised px-3 py-2"
>
  <BossPicture {boss} size={48} />
  <div class="min-w-40 flex-1">
    <h4 class="text-sm font-bold">{boss.name}</h4>
    <p class="text-xs text-ink-muted tabular-nums">
      {boss.kills.toLocaleString('en-US')} {boss.kills === 1 ? 'kill' : 'kills'} · {describeNextStar(boss)}
    </p>
  </div>
  <BossStars stars={boss.stars} />
  <BossDefaultSelect {boss} {pendingStars} {isLocked} {onChoose} />
</li>
