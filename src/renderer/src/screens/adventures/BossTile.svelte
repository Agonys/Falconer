<script lang="ts">
  import BossPicture from '@renderer/screens/bestiary/BossPicture.svelte';
  import type { DailyBoss } from '@shared/views/DailyBosses';
  import type { BossState } from './describeBossState';

  interface Props {
    boss: DailyBoss;
    state: BossState;
    roomCount: number;
    onOpen: () => void;
  }

  let { boss, state: bossState, roomCount, onOpen }: Props = $props();

  const STATE_CLASSES = { available: 'text-gain', timer: 'text-gold', locked: 'text-ink-muted' };

  const rooms = $derived(
    roomCount === 0 ? 'no rooms' : roomCount === 1 ? '1 room' : `${roomCount} rooms`,
  );
</script>

<li>
  <button
    type="button"
    class="flex h-full w-full items-center gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2 text-left hover:border-focus"
    onclick={onOpen}
  >
    <BossPicture {boss} size={48} />
    <span class="min-w-0 flex-1">
      <span class="block text-sm font-bold">{boss.name}</span>
      <span class={['block text-xs tabular-nums', STATE_CLASSES[bossState.kind]]}>
        {bossState.text}
      </span>
    </span>
    <span class={['flex-none text-sm tabular-nums', roomCount > 0 ? 'text-ink' : 'text-ink-muted']}>
      {rooms}
    </span>
  </button>
</li>
