<script lang="ts">
  import ChevronsUp from '@lucide/svelte/icons/chevrons-up';
  import Crown from '@lucide/svelte/icons/crown';
  import X from '@lucide/svelte/icons/x';
  import { abbreviateVocation, readGameVocation } from '@renderer/game/vocations';
  import type { PartyCardMember } from '@shared/views/Social';

  interface Props {
    member: PartyCardMember;
    /** The player leads: the others' rows carry the leader's buttons. */
    canManage: boolean;
    isInHunt: boolean;
    /** The running vote to remove someone; its buttons wait until it is over. */
    kickVote: { targetId: number; yes: number; needed: number } | null;
    onPromote: () => void;
    onKick: () => void;
  }

  let { member, canManage, isInHunt, kickVote, onPromote, onKick }: Props = $props();

  const BUTTON = 'grid size-7 place-items-center rounded-md border border-line-strong';

  const vocation = $derived(readGameVocation(member.vocation, member.level));
  const kickTitle = $derived(
    isInHunt ? `Call a vote to remove ${member.name}` : `Remove ${member.name} from the party`,
  );
</script>

<li class="flex min-h-8 items-center gap-2 border-t border-line first:border-t-0">
  <!-- Its place is kept on the others' rows, so the names line up. -->
  <span class="flex w-3.5 flex-none text-focus" title={member.isLeader ? 'Party leader' : null}>
    {#if member.isLeader}
      <Crown size={14} aria-label="Party leader" />
    {/if}
  </span>
  <span class="min-w-0 truncate font-semibold" title={member.name}>{member.name}</span>
  {#if vocation !== 'None'}
    <span class="flex-none text-xs font-semibold text-ink-muted" title={vocation}>
      {abbreviateVocation(vocation)}
    </span>
  {/if}
  <span class="ml-auto flex flex-none items-baseline gap-2 text-xs tabular-nums">
    {#if kickVote?.targetId === member.id}
      <span class="text-loss" title="Votes to remove">{kickVote.yes}/{kickVote.needed}</span>
    {/if}
    <span class="min-w-11 text-right">
      <span class="text-ink-muted">Lv</span>
      {member.level}
    </span>
  </span>
  {#if canManage}
    <span class="flex w-15 flex-none justify-end gap-1">
      {#if !member.isSelf}
        <button
          type="button"
          class={[BUTTON, 'hover:border-focus']}
          title="Promote {member.name} to leader"
          aria-label="Promote {member.name} to leader"
          onclick={onPromote}
        >
          <ChevronsUp size={14} aria-hidden="true" />
        </button>
        {#if !kickVote}
          <button
            type="button"
            class={[BUTTON, 'hover:border-loss hover:text-loss']}
            title={kickTitle}
            aria-label={kickTitle}
            onclick={onKick}
          >
            <X size={14} aria-hidden="true" />
          </button>
        {:else}
          <span class="size-7"></span>
        {/if}
      {/if}
    </span>
  {/if}
</li>
