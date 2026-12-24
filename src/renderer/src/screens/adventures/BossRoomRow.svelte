<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossRoomListing } from '@shared/views/DailyBosses';

  interface Props {
    slotId: string;
    bossId: string;
    room: DailyBossRoomListing;
    isBlocked: boolean;
  }

  let { slotId, bossId, room, isBlocked }: Props = $props();

  const SEATS = 4;

  let isAskingPassword = $state(false);
  let password = $state('');

  const isDisabled = $derived(isBlocked || adventurePages.isAskedForRoom(slotId));
  const vocations = $derived(
    room.vocations.map((name) => name.charAt(0).toUpperCase() + name.slice(1)).join(', '),
  );

  /** A room with a password asks for it first; the "Join" after it sends. */
  function join(): void {
    if (room.hasPassword && !isAskingPassword) {
      isAskingPassword = true;
      return;
    }

    adventurePages.joinRoom(slotId, bossId, room.roomId, room.hasPassword ? password : undefined);
  }
</script>

<li class="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2">
  <div class="min-w-0 flex-1">
    <p class="flex items-center gap-1 font-bold">
      {#if room.hasPassword}
        <Lock size={12} aria-label="Private room with a password" />
      {/if}
      {room.hostName}
    </p>
    <p class="text-xs text-ink-muted">{vocations}</p>
  </div>
  <span class="flex-none text-xs tabular-nums">{room.vocations.length}/{SEATS}</span>
  {#if isAskingPassword}
    <input
      type="password"
      class="h-8 w-32 rounded-md border border-line-strong bg-surface-sunken px-2 text-xs"
      aria-label="Room password"
      placeholder="Password"
      bind:value={password}
    />
  {/if}
  <button
    type="button"
    class="h-8 flex-none rounded-md border border-line-strong bg-surface px-3 text-xs font-semibold enabled:hover:border-focus disabled:text-ink-muted"
    disabled={isDisabled || (isAskingPassword && password === '')}
    onclick={join}
  >
    Join
  </button>
</li>
