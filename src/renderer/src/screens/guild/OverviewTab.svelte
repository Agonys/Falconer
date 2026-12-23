<script lang="ts">
  import { isExpeditionDone } from '@renderer/screens/character/expeditionThresholds';
  import type { GuildExpeditionsView } from '@shared/views/Expeditions';
  import type { GuildSummary } from '@shared/views/Guild';
  import { CARD } from './classes';
  import { formatCount } from './formatCount';
  import type { GuildClicks } from './guildPrompt';
  import MemberList from './members/MemberList.svelte';
  import NextSlotCard from './NextSlotCard.svelte';

  interface Props {
    guild: GuildSummary;
    expeditions: GuildExpeditionsView | null;
    now: number;
    clicks: GuildClicks;
  }

  let { guild, expeditions, now, clicks }: Props = $props();

  const onlineCount = $derived(guild.members.filter((member) => member.isOnline).length);
  const assignments = $derived(expeditions?.assignments ?? []);
  const doneCount = $derived(assignments.filter(isExpeditionDone).length);
</script>

{#snippet figure(value: string, total: string, caption: string, extra = '')}
  <div>
    <dd class="text-lg font-bold tabular-nums">
      {value}<span class="text-sm font-normal text-ink-muted">{total}</span>
    </dd>
    <dt class="text-xs text-ink-muted">
      {caption}
      {#if extra}<span class="text-gain">· {extra}</span>{/if}
    </dt>
  </div>
{/snippet}

<div class="grid gap-3 @min-[720px]:grid-cols-2 @max-[520px]:gap-2">
  <dl class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 {CARD}">
    {@render figure(
      String(guild.members.length),
      ` / ${guild.memberCap}`,
      'Members',
      `${onlineCount} online`,
    )}
    {@render figure(formatCount(guild.points), '', 'Guild points')}
    {@render figure(String(doneCount), ` / ${assignments.length}`, 'Expeditions done')}
  </dl>
  <NextSlotCard {guild} {clicks} />
</div>

<MemberList {guild} {now} {clicks} />
