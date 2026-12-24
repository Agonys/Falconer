<script lang="ts">
  import BossPicture from '@renderer/screens/bestiary/BossPicture.svelte';
  import type { DailyBoss } from '@shared/views/DailyBosses';
  import type { BossState } from './describeBossState';

  interface Props {
    boss: DailyBoss;
    state: BossState;
    roomCount: number;
  }

  let { boss, state: bossState, roomCount }: Props = $props();

  const STATE_CLASSES = { available: 'text-gain', timer: 'text-gold', locked: 'text-ink-muted' };

  const rooms = $derived(
    roomCount === 0 ? 'no rooms' : roomCount === 1 ? '1 room' : `${roomCount} rooms`,
  );
</script>

<li class="flex items-center gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2">
  <BossPicture {boss} size={48} />
  <div class="min-w-0 flex-1">
    <h4 class="text-sm font-bold">{boss.name}</h4>
    <p class={['text-xs tabular-nums', STATE_CLASSES[bossState.kind]]}>{bossState.text}</p>
  </div>
  <span class={['flex-none text-sm tabular-nums', roomCount > 0 ? 'text-ink' : 'text-ink-muted']}>
    {rooms}
  </span>
</li>
