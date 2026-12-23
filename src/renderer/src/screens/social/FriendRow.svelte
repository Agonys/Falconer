<script lang="ts">
  import UserRoundPlus from '@lucide/svelte/icons/user-round-plus';
  import { abbreviateVocation, readGameVocation } from '@renderer/game/vocations';
  import type { Friend } from '@shared/views/Social';
  import { formatLastSeen } from './formatLastSeen';

  interface Props {
    friend: Friend;
    now: number;
    onInvite: () => void;
    onMenu: (event: MouseEvent) => void;
  }

  let { friend, now, onInvite, onMenu }: Props = $props();

  const vocation = $derived(readGameVocation(friend.vocation, friend.level));
</script>

<li class="flex min-h-8 items-center gap-2 border-t border-line first:border-t-0">
  <!-- Right-click (or the keyboard's menu key) asks to remove; a plain click does nothing. -->
  <button
    type="button"
    class={[
      'flex min-w-0 flex-1 cursor-default items-center gap-2 self-stretch text-left',
      !friend.isOnline && 'opacity-55',
    ]}
    title="Right-click to remove"
    aria-haspopup="menu"
    oncontextmenu={onMenu}
  >
    <span
      class={['size-2 flex-none rounded-full', friend.isOnline ? 'bg-gain' : 'bg-line-strong']}
      title={friend.isOnline ? 'Online' : 'Offline'}
    ></span>
    <span class="truncate font-semibold">{friend.name}</span>
    {#if vocation !== 'None'}
      <span class="flex-none text-xs font-semibold text-ink-muted" title={vocation}>
        {abbreviateVocation(vocation)}
      </span>
    {/if}
    <span class="ml-auto flex flex-none items-baseline gap-2 text-xs tabular-nums">
      {#if !friend.isOnline && friend.lastSeenAt !== null}
        <span class="text-ink-muted">{formatLastSeen(friend.lastSeenAt, now)}</span>
      {/if}
      {#if friend.level !== null}
        <span class="min-w-13 text-right">
          <span class="text-ink-muted">Lv</span>
          {friend.level}
        </span>
      {/if}
    </span>
  </button>
  <!-- Offline rows keep its place, so the levels line up. -->
  <span class="flex w-7 flex-none justify-center">
    {#if friend.isOnline}
      <button
        type="button"
        class="grid size-7 place-items-center rounded-md border border-line-strong hover:border-focus"
        title="Invite to party"
        aria-label="Invite {friend.name} to party"
        onclick={onInvite}
      >
        <UserRoundPlus size={14} aria-hidden="true" />
      </button>
    {/if}
  </span>
</li>
