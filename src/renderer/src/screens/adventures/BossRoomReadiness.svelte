<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Hourglass from '@lucide/svelte/icons/hourglass';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossRoomView } from '@shared/views/DailyBosses';
  import { describeRoomStart } from './describeRoomStart';
  import StartFightDialog from './StartFightDialog.svelte';

  interface Props {
    slotId: string;
    room: DailyBossRoomView;
  }

  let { slotId, room }: Props = $props();

  /** A bigger room's empty seats are counted in one chip. */
  const LISTED_SEATS = 4;
  const CHIP = 'flex min-w-0 items-center gap-1.5 rounded-md border px-2 py-1 text-xs';

  let isConfirming = $state(false);

  const start = $derived(describeRoomStart(room));
  const isHost = $derived(room.hostId === room.youId);
  const readyCount = $derived(room.members.filter(({ isReady }) => isReady).length);
  const emptyCount = $derived(Math.max(0, room.seats - room.members.length));

  // A room that changed under the question takes it away.
  $effect(() => {
    if (!isHost || start.isDisabled || room.isDeparting) isConfirming = false;
  });

  function press(): void {
    if (isHost) {
      isConfirming = true;
      return;
    }

    const isReady = start.label === 'Ready';
    adventurePages.changeRoom(slotId, { type: 'ready', isReady });
  }

  function startFight(): void {
    isConfirming = false;
    adventurePages.changeRoom(slotId, { type: 'start' });
  }
</script>

<section
  class="flex min-w-72 flex-1 flex-wrap items-center justify-end gap-x-4 gap-y-2"
  aria-label="Ready state"
>
  <div class="flex min-w-60 flex-1 flex-col gap-1.5">
    <p
      class={[
        'text-sm tabular-nums',
        readyCount === room.members.length ? 'text-gain' : 'text-ink-muted',
      ]}
    >
      Ready {readyCount}/{room.members.length}
    </p>
    <ul class="flex max-h-24 flex-wrap gap-1.5 overflow-auto">
      {#each room.members as member (member.characterId)}
        <li
          class={[
            CHIP,
            member.isReady
              ? 'border-gain bg-gain/15 font-semibold'
              : 'border-dashed border-line-strong text-ink-muted',
          ]}
        >
          {#if member.isReady}
            <Check size={14} class="flex-none text-gain" aria-hidden="true" />
          {:else}
            <Hourglass size={14} class="flex-none" aria-hidden="true" />
          {/if}
          <span class="max-w-32 truncate">{member.name}</span>
          <span class="sr-only">{member.isReady ? 'ready' : 'preparing'}</span>
        </li>
      {/each}
      {#if room.seats <= LISTED_SEATS}
        {#each Array.from({ length: emptyCount }) as _, index (index)}
          <li class="{CHIP} border-dotted border-line text-ink-muted">Empty seat</li>
        {/each}
      {:else if emptyCount > 0}
        <li class="{CHIP} border-dotted border-line text-ink-muted">{emptyCount} empty seats</li>
      {/if}
    </ul>
  </div>

  <div class="flex max-w-56 flex-col items-end gap-1 text-right">
    {#if room.isDeparting}
      <p class="text-xs">The room is leaving. Gathering everyone on the host's world…</p>
    {:else}
      <button
        type="button"
        class={[
          'h-10 min-w-32 rounded-md border px-5 text-sm font-semibold disabled:border-line disabled:bg-transparent disabled:text-ink-muted',
          isHost
            ? 'border-focus bg-focus text-surface enabled:hover:brightness-110'
            : 'border-focus bg-focus/15 enabled:hover:bg-focus/25',
        ]}
        disabled={start.isDisabled || adventurePages.isAskedForRoom(slotId)}
        onclick={press}
      >
        {start.label}
      </button>
      <p class="text-xs text-ink-muted">{start.hint}</p>
    {/if}
  </div>
</section>

{#if isConfirming}
  <StartFightDialog
    warnings={start.warnings}
    onConfirm={startFight}
    onClose={() => (isConfirming = false)}
  />
{/if}
