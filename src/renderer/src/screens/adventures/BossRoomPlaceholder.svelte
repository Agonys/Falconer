<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossEntry } from '@shared/views/DailyBosses';
  import { describeRoomRefusal } from './describeRoomRefusal';

  interface Props {
    slotId: string;
    room: NonNullable<DailyBossEntry['room']>;
    refusal: DailyBossEntry['refusal'];
  }

  let { slotId, room, refusal }: Props = $props();

  const host = $derived(room.isHost ? 'your own room' : `${room.hostName}'s room`);
  const members = $derived(room.memberCount === 1 ? '1 member' : `${room.memberCount} members`);
</script>

<!-- Stands in for the room's screen (FAL-100), so nobody is stuck in a room. -->
<div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 text-center">
  <h4 class="text-lg font-bold">{room.bossName}</h4>
  <p>You are in {host}</p>
  <p class="text-sm text-ink-muted">{members}</p>
  <button
    type="button"
    class="h-9 rounded-md border border-line-strong bg-surface px-4 text-sm enabled:hover:border-focus disabled:text-ink-muted"
    disabled={adventurePages.isAskedForRoom(slotId)}
    onclick={() => adventurePages.leaveRoom(slotId)}
  >
    Leave the room
  </button>
  {#if refusal}
    <p class="text-sm text-loss" role="alert">{describeRoomRefusal(refusal)}</p>
  {/if}
</div>
