<script lang="ts">
  import type { Boss } from '@shared/views/Bosstiary';
  import BossDefaultSelect from './BossDefaultSelect.svelte';
  import BossPicture from './BossPicture.svelte';
  import BossStars from './BossStars.svelte';
  import { describeNextStar } from './describeNextStar';

  interface Props {
    boss: Boss;
    rank: number;
    pendingStars: number | null;
    isLocked: boolean;
    onChoose: (stars: number) => void;
  }

  let { boss, rank, pendingStars, isLocked, onChoose }: Props = $props();
</script>

<li
  class={[
    'relative flex min-w-0 flex-col items-center gap-1 rounded-lg border bg-surface-raised p-3 text-center',
    rank === 1 ? 'border-focus' : 'border-line',
  ]}
>
  <span class="absolute top-2 left-2 text-xs font-bold text-ink-muted">#{rank}</span>
  <BossPicture {boss} size={64} />
  <h4 class="max-w-full text-sm font-bold wrap-break-word">{boss.name}</h4>
  <BossStars stars={boss.stars} />
  <p>
    <strong class="text-lg tabular-nums">{boss.kills.toLocaleString('en-US')}</strong>
    <span class="text-xs text-ink-muted">{boss.kills === 1 ? 'kill' : 'kills'}</span>
  </p>
  <p class="text-xs text-ink-muted">{describeNextStar(boss)}</p>
  <BossDefaultSelect {boss} {pendingStars} {isLocked} {onChoose} />
</li>
