<script lang="ts">
  import type { DailyBossEntry, DailyBossRoomListing } from '@shared/views/DailyBosses';
  import BossRoomRow from './BossRoomRow.svelte';
  import { describeRoomRefusal } from './describeRoomRefusal';

  interface Props {
    slotId: string;
    bossId: string;
    rooms: DailyBossRoomListing[];
    /** No room of the boss can be joined now; the bar below says why. */
    isBlocked: boolean;
    refusal: DailyBossEntry['refusal'];
  }

  let { slotId, bossId, rooms, isBlocked, refusal }: Props = $props();
</script>

<section class="flex min-w-0 flex-col gap-2" aria-label="Open rooms">
  <h4 class="font-bold">{rooms.length === 0 ? 'Open rooms' : `Open rooms (${rooms.length})`}</h4>
  <ul class="flex flex-col border-t border-line text-sm">
    {#each rooms as room (room.roomId)}
      <BossRoomRow {slotId} {bossId} {room} {isBlocked} />
    {:else}
      <li class="border-b border-line py-2 text-xs text-ink-muted">
        No rooms are open. Open one and they will come.
      </li>
    {/each}
  </ul>
  {#if refusal}
    <p class="text-sm text-loss" role="alert">{describeRoomRefusal(refusal)}</p>
  {/if}
</section>
