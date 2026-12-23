<script lang="ts">
  import type { GuildClicks } from '@renderer/screens/guild/guildPrompt';
  import type { GuildSummary, GuildView } from '@shared/views/Guild';
  import ApplicationsCard from './ApplicationsCard.svelte';
  import ClaimLeadership from './ClaimLeadership.svelte';
  import GuildHistory from './GuildHistory.svelte';
  import LeaveGuild from './LeaveGuild.svelte';
  import RankTitles from './RankTitles.svelte';

  interface Props {
    guild: GuildSummary;
    log: GuildView['log'];
    now: number;
    clicks: GuildClicks;
  }

  let { guild, log, now, clicks }: Props = $props();
</script>

<!-- A plain member only leaves, or claims an absent leader's place, as in the game. -->
<div
  class={[
    'grid items-start gap-3 @max-[520px]:gap-2',
    guild.can.readLog && '@min-[820px]:grid-cols-2',
  ]}
>
  <div class="flex min-w-0 flex-col gap-3 @max-[520px]:gap-2">
    {#if guild.can.claimLeadership}
      <ClaimLeadership {guild} {now} {clicks} />
    {/if}
    {#if guild.can.answerApplications}
      <ApplicationsCard {guild} {now} {clicks} />
      <RankTitles {guild} {clicks} />
    {/if}
    <LeaveGuild {guild} {clicks} />
  </div>
  {#if guild.can.readLog}
    <GuildHistory {log} {now} {clicks} />
  {/if}
</div>
