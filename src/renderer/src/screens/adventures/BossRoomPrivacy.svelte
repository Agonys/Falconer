<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossRoomView } from '@shared/views/DailyBosses';

  interface Props {
    slotId: string;
    room: DailyBossRoomView;
  }

  let { slotId, room }: Props = $props();

  let password = $state('');

  const isHost = $derived(room.hostId === room.youId && !room.isDeparting);
  const isBusy = $derived(adventurePages.isAskedForRoom(slotId));
  const title = $derived(room.isPublic ? 'Public room' : 'Private room');
  const explanation = $derived.by(() => {
    if (room.isPublic) return 'A public room. Anyone who can pass the door may walk in.';
    if (room.hasPassword)
      return 'A private room with a password. Anyone who knows it, or whom the host invites, can walk in.';

    return 'A private room. Only the people the host invites can walk in.';
  });

  /** An empty one removes the password: the room then takes invites only. */
  function savePassword(event: SubmitEvent): void {
    event.preventDefault();
    adventurePages.changeRoom(slotId, { type: 'privacy', isPublic: false, password });
    password = '';
  }
</script>

<section class="flex flex-none flex-col gap-2" aria-label="Privacy">
  <div class="flex min-h-8 flex-wrap items-center gap-3">
    {#if isHost}
      <div class="flex items-center gap-2 text-xs font-bold">
        <Switch
          label="Private room"
          isOn={!room.isPublic}
          isDisabled={isBusy}
          onToggle={(isPrivate) =>
            adventurePages.changeRoom(slotId, { type: 'privacy', isPublic: !isPrivate })}
        />
        Private room
      </div>
    {:else}
      <p class="text-xs font-bold">{title}</p>
    {/if}
    {#if room.hasPassword && !room.isPublic}
      <p class="flex items-center gap-1 text-xs text-ink-muted">
        <Lock size={12} aria-hidden="true" /> Password set
      </p>
    {/if}
  </div>
  <p class="text-xs text-ink-muted">{explanation}</p>
  {#if isHost && !room.isPublic}
    <form class="flex gap-2" autocomplete="off" onsubmit={savePassword}>
      <input
        type="text"
        class="h-8 w-56 min-w-0 rounded-md border border-line bg-surface-sunken px-2 text-xs"
        aria-label="Room password"
        placeholder={room.hasPassword ? 'Password set. Type a new one' : 'Password (optional)'}
        maxlength="16"
        spellcheck="false"
        bind:value={password}
      />
      <button
        type="submit"
        class="h-8 flex-none rounded-md border border-line-strong bg-surface px-3 text-xs font-semibold enabled:hover:border-focus disabled:text-ink-muted"
        title="Leave it empty to remove the password. The room then takes invites only."
        disabled={isBusy}
      >
        Save
      </button>
    </form>
  {/if}
</section>
