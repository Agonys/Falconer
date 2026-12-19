<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import CharacterCard from './CharacterCard.svelte';
  import DamageShare from './DamageShare.svelte';
  import KillsPanel from './KillsPanel.svelte';
  import { frameColumnsClass } from './overviewLayout';
  import {
    formatDuration,
    huntDurationMs,
    longestTally,
    type OverviewGroup,
    partyExperience,
    partyKills,
    partyMoney,
    perHour,
    summarizeKills,
  } from './overviewModel';
  import StatTile from './StatTile.svelte';

  interface Props {
    group: OverviewGroup & { members: NonNullable<OverviewGroup['members']> };
    now: number;
    /** The columns of the page it takes. */
    spanClass: string;
  }

  let { group, now, spanClass }: Props = $props();

  const UNKNOWN = '—';

  const tally = $derived(longestTally(group.characters));
  const kills = $derived(summarizeKills(partyKills(group.characters), tally, now));
  const first = $derived(group.characters[0].inGame);
  const place = $derived(first.huntName ?? (first.isInCity ? 'In the city' : null));

  const money = $derived(partyMoney(group.characters, now));
  const experience = $derived(tally ? partyExperience(group.members, tally) : null);
  const experiencePerHour = $derived(
    tally && experience !== null ? perHour(experience, tally, now) : null,
  );
  const startTime = $derived(
    tally
      ? new Date(tally.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      : null,
  );

  function amount(value: number | null | undefined): string {
    return value == null ? UNKNOWN : formatCompactNumber(Math.round(value));
  }

  /** With a `+` on what's above 0. */
  function signed(value: number | null | undefined): string {
    return value != null && Math.round(value) > 0 ? `+${amount(value)}` : amount(value);
  }

  function toneOfBalance(balance: number): 'neutral' | 'gain' | 'loss' {
    if (balance === 0) return 'neutral';

    return balance > 0 ? 'gain' : 'loss';
  }
</script>

<!-- A party with our characters in it: its numbers once, then each of ours once. -->
<section
  class={[
    '@container flex min-w-0 flex-col gap-3 rounded-lg border border-line-strong bg-surface-sunken p-3',
    spanClass,
  ]}
  aria-label="Party of {group.members.length}"
>
  <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
    <h3 class="text-sm font-bold">Party of {group.members.length}</h3>
    {#if place}<span class="text-xs text-ink-muted">{place}</span>{/if}
  </header>

  <!-- The party's numbers and damage on the left, its kills to the right; narrow, one column. -->
  <div class="grid items-start gap-2 @min-[820px]:grid-cols-[minmax(0,1fr)_minmax(260px,340px)]">
    <div class="flex min-w-0 flex-col gap-2">
      <div class="grid grid-cols-[repeat(auto-fit,minmax(116px,1fr))] gap-2">
        <StatTile
          label="Hunt time"
          value={tally ? formatDuration(huntDurationMs(tally, now)) : UNKNOWN}
          detail={startTime ? `Started ${startTime}` : UNKNOWN}
          title={tally?.endedAt ? 'The last hunt: back in the city' : "The game's hunt clock"}
        />
        <StatTile
          label="Balance"
          value={signed(money?.balance)}
          detail="{signed(money?.balancePerHour)}/h"
          tone={toneOfBalance(money?.balance ?? 0)}
          title="Profit less waste of our characters in the party"
        />
        <StatTile
          label="Total XP"
          value={amount(experience)}
          detail="{amount(experiencePerHour)}/h"
          title="What the whole party gained near us since we began counting"
        />
        <StatTile
          label="Profit"
          value={amount(money?.profit)}
          detail="{amount(money?.profitPerHour)}/h"
          tone={(money?.profit ?? 0) > 0 ? 'gain' : 'neutral'}
          title="What our characters in the party looted, priced as the game's analyzer does"
        />
        <StatTile
          label="Waste"
          value={amount(money?.waste)}
          detail="{amount(money?.wastePerHour)}/h"
          tone={(money?.waste ?? 0) > 0 ? 'loss' : 'neutral'}
          title="The potions and runes our characters in the party used"
        />
      </div>
      <DamageShare members={group.members} />
    </div>
    <KillsPanel {kills} />
  </div>

  <div class={['grid gap-2', frameColumnsClass(group.characters.length)]}>
    {#each group.characters as entry (entry.slotId)}
      <CharacterCard {entry} {now} />
    {/each}
  </div>
</section>
