<script lang="ts">
  import ContextMenu from '@renderer/components/ContextMenu.svelte';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { CARD, INPUT } from '@renderer/screens/guild/classes';
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import { matchesSearch } from '@renderer/screens/social/matchesSearch';
  import type { GuildMemberRow, GuildSummary } from '@shared/views/Guild';
  import { describeMemberMenu } from './describeMemberMenu';
  import InviteButton from './InviteButton.svelte';
  import MemberRow from './MemberRow.svelte';
  import { sortMembers } from './sortMembers';

  interface Props {
    guild: GuildSummary;
    now: number;
    clicks: GuildClicks;
  }

  let { guild, now, clicks }: Props = $props();

  let search = $state('');
  let isOnlineOnly = $state(false);
  let menu = $state.raw<{ name: string; point: { x: number; y: number } } | null>(null);

  const members = $derived(sortMembers(guild.members));
  const shown = $derived(
    members.filter(
      (member) => (!isOnlineOnly || member.isOnline) && matchesSearch(member.name, search),
    ),
  );
  /** As they are now: a member may leave, or change rank, under an open menu. */
  const menuMember = $derived(guild.members.find((member) => member.name === menu?.name));
  const menuEntries = $derived(
    menuMember ? describeMemberMenu(menuMember, guild, clicks) : [],
  );

  function hasMenu(member: GuildMemberRow): boolean {
    return describeMemberMenu(member, guild, clicks).length > 0;
  }
</script>

<section class="flex flex-col gap-2 {CARD}" aria-label="Members">
  <div class="flex flex-wrap items-center gap-2">
    <SearchField
      class="min-w-0 flex-1 basis-40"
      inputClass={INPUT}
      placeholder="Search member"
      aria-label="Search member"
      spellcheck="false"
      bind:value={search}
    />
    <label class="flex h-8 items-center gap-1.5 text-xs">
      <input type="checkbox" class="accent-focus" bind:checked={isOnlineOnly} />
      Online only
    </label>
    <InviteButton {guild} {clicks} />
  </div>

  <!-- Columns share the width evenly beside the name, so a wide pane spreads them out. -->
  <table class="w-full table-fixed text-sm">
    <thead class="text-left text-xs text-ink-muted">
      <tr>
        <th
          class="w-[45%] py-1.5 font-normal @min-[600px]:w-[35%] @min-[820px]:w-[30%] @min-[960px]:w-[26%]"
        >
          Name
        </th>
        <th class="px-2 font-normal @max-[560px]:hidden">Rank</th>
        <th class="px-2 text-right font-normal">Level</th>
        <th
          class="px-2 text-right font-normal @max-[440px]:hidden"
          title="Points given to the guild: expedition kills, deposited gold and products"
        >
          Contribution
        </th>
        {#if guild.can.seeDonatedGold}
          <th class="px-2 text-right font-normal @max-[820px]:hidden">Gold donated</th>
        {/if}
        <th class="px-2 text-right font-normal @max-[600px]:hidden">Last seen</th>
        <th class="px-2 text-right font-normal @max-[960px]:hidden">Joined</th>
        <th class="w-10"><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      {#each shown as member (member.name)}
        <MemberRow
          {member}
          rankTitle={guild.rankTitles[member.rankLevel] ?? ''}
          canSeeGold={guild.can.seeDonatedGold}
          hasMenu={hasMenu(member)}
          {now}
          onMenu={(point) => (menu = { name: member.name, point })}
        />
      {:else}
        <tr>
          <td colspan="8" class="py-1.5 text-xs text-ink-muted">
            {isOnlineOnly && !search.trim() ? 'Nobody is online.' : 'No member matches.'}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</section>

{#if menu && menuEntries.length > 0}
  <ContextMenu
    label={menu.name}
    entries={menuEntries.map((entry) => ({
      ...entry,
      onChoose: () => {
        menu = null;
        entry.onChoose();
      },
    }))}
    point={menu.point}
    onClose={() => (menu = null)}
  />
{/if}
