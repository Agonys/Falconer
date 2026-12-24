<script lang="ts">
  import ChatBox from '@renderer/components/ChatBox.svelte';
  import BossPicture from '@renderer/screens/bestiary/BossPicture.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { DailyBossEntry, DailyBossRoomView } from '@shared/views/DailyBosses';
  import BossRoomLoadout from './BossRoomLoadout.svelte';
  import BossRoomMembers from './BossRoomMembers.svelte';
  import BossRoomPrivacy from './BossRoomPrivacy.svelte';
  import BossRoomReadiness from './BossRoomReadiness.svelte';
  import BossRoomRefusal from './BossRoomRefusal.svelte';

  interface Props {
    slotId: string;
    room: DailyBossRoomView;
    refusal: DailyBossEntry['refusal'];
  }

  let { slotId, room, refusal }: Props = $props();

  /** The game's own limits. */
  const NAME_MAX_LENGTH = 32;
  const CHAT_MAX_LENGTH = 160;

  let name = $state('');

  const isHost = $derived(room.hostId === room.youId);
  const hostName = $derived(
    room.members.find(({ characterId }) => characterId === room.hostId)?.name ?? '',
  );

  function invite(event: SubmitEvent): void {
    event.preventDefault();
    if (!name.trim()) return;

    adventurePages.tellRoom(slotId, { type: 'invite', name });
    name = '';
  }
</script>

<button
  type="button"
  class="flex-none self-start text-xs text-ink-muted hover:text-ink disabled:opacity-45"
  disabled={adventurePages.isAskedForRoom(slotId)}
  onclick={() => adventurePages.leaveRoom(slotId)}
>
  ‹ Leave the room
</button>

<!-- The ready state wraps under the boss in a narrow pane. -->
<header class="flex flex-none flex-wrap items-center gap-x-6 gap-y-3 border-b border-line pb-3">
  <div class="flex min-w-0 items-center gap-3">
    {#if room.look}
      <BossPicture boss={room.look} size={64} />
    {/if}
    <div class="min-w-0">
      <p class="text-xs font-bold tracking-wider text-ink-muted uppercase">Boss room</p>
      <h4 class="text-lg font-bold">{room.bossName}</h4>
      <p class="text-xs text-ink-muted">
        {room.members.length} of {room.seats} seats ·
        {isHost ? 'You are the host' : `Host: ${hostName}`}
      </p>
    </div>
  </div>
  <BossRoomReadiness {slotId} {room} />
</header>

<div class="grid flex-none gap-x-6 gap-y-4 @min-[560px]:grid-cols-2">
  <section class="flex min-w-0 flex-col gap-2" aria-label="Your group">
    <h4 class="font-bold">Your group</h4>
    <BossRoomLoadout {slotId} {room} />
    <BossRoomMembers {slotId} {room} />
    {#if isHost && !room.isDeparting}
      <form class="flex gap-2" autocomplete="off" onsubmit={invite}>
        <input
          type="text"
          class="h-8 min-w-0 flex-1 rounded-md border border-line bg-surface-sunken px-2 text-xs"
          placeholder="Invite by name"
          aria-label="Invite by name"
          maxlength={NAME_MAX_LENGTH}
          spellcheck="false"
          bind:value={name}
        />
        <button
          type="submit"
          class="h-8 flex-none rounded-md border border-line-strong bg-surface px-3 text-xs font-semibold enabled:hover:border-focus disabled:text-ink-muted"
          disabled={!name.trim()}
        >
          Invite
        </button>
      </form>
    {/if}
  </section>
  <div class="flex min-w-0 flex-col gap-4">
    <BossRoomPrivacy {slotId} {room} />
    <section class="flex h-80 min-w-0 flex-col gap-2" aria-label="Chat">
      <h4 class="font-bold">Chat</h4>
      <ChatBox
        lines={room.chat}
        label="Room chat"
        emptyText="Nobody has said anything yet."
        placeholder="Say something to the room"
        maxLength={CHAT_MAX_LENGTH}
        onSay={(text) => adventurePages.tellRoom(slotId, { type: 'say', text })}
      >
        {#snippet line(said: DailyBossRoomView['chat'][number])}
          {#if said.from === ''}
            <span class="text-ink-muted italic">{said.text}</span>
          {:else}
            <strong>{said.from}:</strong> {said.text}
          {/if}
        {/snippet}
      </ChatBox>
    </section>
  </div>
</div>

{#if refusal}
  <BossRoomRefusal {refusal} />
{/if}
