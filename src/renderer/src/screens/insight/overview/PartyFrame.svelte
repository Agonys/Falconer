<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import CharacterCard from './CharacterCard.svelte';
  import KillsPanel from './KillsPanel.svelte';
  import {
    formatDuration,
    huntDurationMs,
    longestTally,
    type OverviewGroup,
    partyExperience,
    partyKills,
    perHour,
  } from './overviewModel';
  import StatCell from './StatCell.svelte';

  interface Props {
    group: OverviewGroup & { members: NonNullable<OverviewGroup['members']> };
    now: number;
  }

  let { group, now }: Props = $props();

  const UNKNOWN = '—';

  const tally = $derived(longestTally(group.characters));
  const kills = $derived(partyKills(group.characters));
  const first = $derived(group.characters[0].inGame);
  const place = $derived(first.huntName ?? (first.isInCity ? 'In the city' : null));

  const spent = $derived(group.members.map((member) => member.spentGold));
  const hasSharedCosts = $derived(spent.some((gold) => gold !== null));
  const experiencePerHour = $derived(
    tally ? perHour(partyExperience(group.members, tally), tally, now) : null,
  );

  function formatRate(value: number | null): string {
    return value === null ? UNKNOWN : formatCompactNumber(Math.round(value));
  }
</script>

<!-- A party with our characters in it: its numbers once, then each of ours once. -->
<section
  class="@container flex min-w-0 flex-col gap-3 rounded-lg border border-line-strong bg-surface-sunken p-3"
  style:flex="{group.characters.length} 1 {group.characters.length * 300}px"
  aria-label="Party of {group.members.length}"
>
  <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
    <h3 class="text-sm font-bold">Party of {group.members.length}</h3>
    {#if place}<span class="text-xs text-ink-muted">{place}</span>{/if}
  </header>

  <!-- The party's numbers on the left, its kills on the right; below 560px, one under the other. -->
  <div class="grid gap-3 @min-[560px]:grid-cols-[minmax(200px,auto)_1fr]">
    <div class="grid grid-cols-2 content-start gap-2">
      <StatCell
        label="Hunt time"
        value={tally ? formatDuration(huntDurationMs(tally, now)) : UNKNOWN}
        title={tally?.endedAt ? 'The last hunt: back in the city' : "The game's hunt clock"}
      />
      <StatCell
        label="Party XP/h"
        value={formatRate(experiencePerHour)}
        title="The experience the game showed over each member near our characters"
      />
      <StatCell
        label="Damage/h"
        value={formatRate(group.members.reduce((sum, member) => sum + member.damagePerSecond, 0) * 3600)}
        title="The party's own counters"
      />
      <StatCell
        label="Healing/h"
        value={formatRate(group.members.reduce((sum, member) => sum + member.healingPerSecond, 0) * 3600)}
        title="The party's own counters"
      />
      <StatCell
        label="Waste"
        value={hasSharedCosts
          ? formatCompactNumber(spent.reduce<number>((sum, gold) => sum + (gold ?? 0), 0))
          : UNKNOWN}
        title={hasSharedCosts ? 'Supplies spent, from the shared costs' : 'Known while the party shares its costs'}
      />
    </div>
    <KillsPanel {kills} />
  </div>

  <div class="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-2">
    {#each group.characters as entry (entry.slotId)}
      <CharacterCard {entry} {now} />
    {/each}
  </div>
</section>
