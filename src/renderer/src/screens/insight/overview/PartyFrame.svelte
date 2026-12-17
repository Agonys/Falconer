<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import CharacterCard from './CharacterCard.svelte';
  import KillsPanel from './KillsPanel.svelte';
  import {
    formatDuration,
    huntDurationMs,
    longestTally,
    type OverviewGroup,
    partyKills,
    partyMoney,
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

  const money = $derived(partyMoney(group.characters));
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

  <!-- The party's numbers on the left, its kills to the far right; below 560px, one under the other. -->
  <div class="grid gap-3 @min-[560px]:grid-cols-[auto_1fr] @min-[560px]:gap-6">
    <div class="grid grid-cols-2 content-start gap-2">
      <StatCell
        label="Hunt time"
        value={tally ? formatDuration(huntDurationMs(tally, now)) : UNKNOWN}
        title={tally?.endedAt ? 'The last hunt: back in the city' : "The game's hunt clock"}
      />
      <StatCell
        label="Profit"
        value={money ? formatCompactNumber(money.profit) : UNKNOWN}
        isGain={(money?.profit ?? 0) > 0}
        title="What our characters in the party looted, priced as the game's analyzer does"
      />
      <StatCell
        label="Waste"
        value={money ? formatCompactNumber(money.waste) : UNKNOWN}
        isLoss={(money?.waste ?? 0) > 0}
        title="The potions and runes our characters in the party used"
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
