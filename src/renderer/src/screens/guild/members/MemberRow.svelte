<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import { abbreviateVocation, readGameVocation } from '@renderer/game/vocations';
  import { formatAgo } from '@renderer/screens/guild/formatAgo';
  import { formatCount } from '@renderer/screens/guild/formatCount';
  import type { GuildMemberRow } from '@shared/views/Guild';

  interface Props {
    member: GuildMemberRow;
    rankTitle: string;
    canSeeGold: boolean;
    hasMenu: boolean;
    now: number;
    onMenu: (point: { x: number; y: number }) => void;
  }

  let { member, rankTitle, canSeeGold, hasMenu, now, onMenu }: Props = $props();

  const LEADER_RANK = 2;

  const vocation = $derived(readGameVocation(member.vocation, member.level));
  const seen = $derived.by(() => {
    if (member.isOnline) return 'Online';

    return member.lastSeenAt === null ? 'Offline' : formatAgo(member.lastSeenAt, now);
  });
  const contributionParts = $derived(
    [
      `${formatCount(member.expeditionPoints)} from expeditions`,
      `${formatCount(member.contribution - member.expeditionPoints - member.bankPoints)} from gold`,
      `${formatCount(member.bankPoints)} from products`,
    ].join(' · '),
  );

  function openMenu(event: MouseEvent): void {
    event.preventDefault();
    if (hasMenu) onMenu({ x: event.clientX, y: event.clientY });
  }

  function openFromButton(event: MouseEvent): void {
    const { left, bottom } = (event.currentTarget as HTMLElement).getBoundingClientRect();
    onMenu({ x: left, y: bottom });
  }
</script>

<tr class="h-9 border-t border-line tabular-nums hover:bg-surface" oncontextmenu={openMenu}>
  <td class={['pr-2', !member.isOnline && 'opacity-55']}>
    <span class="flex items-center gap-2">
      <span
        class={['size-2 flex-none rounded-full', member.isOnline ? 'bg-gain' : 'bg-line-strong']}
        title={member.isOnline ? 'Online' : 'Offline'}
      ></span>
      <span class="truncate font-semibold">{member.name}</span>
      {#if vocation !== 'None'}
        <span class="flex-none text-xs font-semibold text-ink-muted" title={vocation}>
          {abbreviateVocation(vocation)}
        </span>
      {/if}
    </span>
  </td>
  <td
    class={[
      'truncate px-2 @max-[560px]:hidden',
      member.rankLevel === LEADER_RANK ? 'text-gold' : 'text-ink-muted',
    ]}
    title={rankTitle}
  >
    {rankTitle}
  </td>
  <td class="px-2 text-right">{member.level ?? ''}</td>
  <td class="px-2 text-right @max-[440px]:hidden" title={canSeeGold ? contributionParts : undefined}>
    {formatCount(member.contribution)}
  </td>
  {#if canSeeGold}
    <td class="px-2 text-right text-gold @max-[820px]:hidden">
      {member.donatedGold > 0 ? formatCount(member.donatedGold) : '–'}
    </td>
  {/if}
  <td
    class={[
      'px-2 text-right text-xs whitespace-nowrap @max-[600px]:hidden',
      member.isOnline ? 'text-gain' : 'text-ink-muted',
    ]}
  >
    {seen}
  </td>
  <td class="px-2 text-right text-xs whitespace-nowrap text-ink-muted @max-[960px]:hidden">
    {formatAgo(member.joinedAt, now)}
  </td>
  <td class="pl-3">
    {#if hasMenu}
      <button
        type="button"
        class="grid size-7 place-items-center rounded-md text-ink-muted hover:bg-line hover:text-ink"
        title="Actions"
        aria-label="Actions for {member.name}"
        aria-haspopup="menu"
        onclick={openFromButton}
      >
        <Ellipsis size={15} aria-hidden="true" />
      </button>
    {/if}
  </td>
</tr>
