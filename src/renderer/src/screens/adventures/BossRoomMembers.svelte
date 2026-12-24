<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown';
  import X from '@lucide/svelte/icons/x';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossRoomView } from '@shared/views/DailyBosses';
  import { describeMemberLock } from './describeMemberLock';
  import { describeCurse } from './describeRoomStart';

  interface Props {
    slotId: string;
    room: DailyBossRoomView;
  }

  let { slotId, room }: Props = $props();

  /** A bigger room's empty seats are counted in one line. */
  const LISTED_SEATS = 4;

  const isHost = $derived(room.hostId === room.youId);
  const emptyCount = $derived(Math.max(0, room.seats - room.members.length));
  const curse = $derived(describeCurse(room.bossId));

  function toTitleCase(vocation: string): string {
    return vocation.charAt(0).toUpperCase() + vocation.slice(1);
  }
</script>

<ol class="flex flex-none flex-col" aria-label="Members">
  {#each room.members as member (member.characterId)}
    <li class="flex items-center gap-2 border-b border-line py-2">
      <div class="min-w-0 flex-1">
        <p class="flex items-center gap-1 font-bold">
          <span class="truncate">{member.name}</span>
          {#if member.characterId === room.hostId}
            <Crown size={12} class="flex-none text-gold" aria-label="The host" />
          {/if}
          {#if member.stars > 0}
            <span class="flex-none text-xs text-gold" title="Stars lit on this run">
              {'★'.repeat(member.stars)}
            </span>
          {/if}
        </p>
        <p class="text-xs text-ink-muted">
          {toTitleCase(member.vocation)} · level {member.level}
          {#if member.lock !== null}
            <span class="text-loss">· {describeMemberLock(member.lock)}</span>
          {/if}
          {#if curse && member.isCursed}
            <span class="text-loss">· No {curse.item}</span>
          {/if}
        </p>
      </div>
      <span class={['flex-none text-xs', member.isReady ? 'text-gain' : 'text-ink-muted']}>
        {member.isReady ? 'Ready' : 'Preparing'}
      </span>
      {#if isHost && member.characterId !== room.youId}
        <button
          type="button"
          class="flex size-7 flex-none items-center justify-center rounded-md border border-line-strong enabled:hover:border-loss disabled:text-ink-muted"
          title="Remove {member.name} from the room"
          aria-label="Remove {member.name} from the room"
          disabled={room.isDeparting || adventurePages.isAskedForRoom(slotId)}
          onclick={() =>
            adventurePages.changeRoom(slotId, { type: 'kick', characterId: member.characterId })}
        >
          <X size={14} aria-hidden="true" />
        </button>
      {/if}
    </li>
  {/each}
  {#if room.seats <= LISTED_SEATS}
    {#each Array.from({ length: emptyCount }) as _, index (index)}
      <li class="border-b border-line py-2 text-xs text-ink-muted">Empty seat</li>
    {/each}
  {:else if emptyCount > 0}
    <li class="border-b border-line py-2 text-xs text-ink-muted">{emptyCount} empty seats</li>
  {/if}
</ol>
