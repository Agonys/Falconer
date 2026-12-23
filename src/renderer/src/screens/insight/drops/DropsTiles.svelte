<script lang="ts">
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import { RARITY_ORDER } from '@renderer/screens/hunt/loot/rarityOrder';
  import StatTile from '@renderer/screens/insight/overview/StatTile.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { DropTotals } from './summarizeTotals';

  interface Props {
    totals: DropTotals;
  }

  let { totals }: Props = $props();

  const number = (value: number): string => value.toLocaleString('en-US');
  const isSession = $derived(totals.sessionMs !== null);
  const notableCount = $derived(totals.notable.reduce((sum, { count }) => sum + count, 0));

  /** The rate, or why there is none. */
  function rate(value: number | undefined): string {
    if (!isSession) return 'no rate over all history';
    if (value === undefined) return 'rate after a minute';

    return `${formatCompactNumber(value)} / hr`;
  }
</script>

<div class="grid grid-cols-4 gap-2 @max-[760px]:grid-cols-2">
  <StatTile
    label={isSession ? 'Session gold' : 'Total gold'}
    value={number(totals.itemValue + totals.coins)}
    detail="items + coins"
    title="The items' sell value and the coins looted"
  />
  <StatTile
    label="Item value"
    value={number(totals.itemValue)}
    detail={rate(totals.perHour?.itemValue)}
    title="{number(totals.itemCount)} items at their NPC price"
  />
  <StatTile
    label="Coins picked up"
    value={number(totals.coins)}
    detail={rate(totals.perHour?.coins)}
  />
  <div class="flex min-w-0 flex-col gap-1 rounded-md border border-line bg-surface-raised p-2.5">
    <span class="flex items-center justify-between gap-1">
      <span class="truncate text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
        Notable drops
      </span>
      <select
        class="rounded border border-line-strong bg-surface-raised text-[11px] capitalize"
        aria-label="Notable from rarity"
        title="The lowest rarity counted as notable"
        bind:value={workspace.notableRarity}
      >
        {#each RARITY_ORDER as rarity (rarity)}
          <option value={rarity}>{rarity} +</option>
        {/each}
      </select>
    </span>
    <span class="font-mono text-xl font-bold">{number(notableCount)}</span>
    <span class="flex flex-wrap gap-x-2 font-mono text-[12px] capitalize">
      {#each totals.notable as { rarity, count } (rarity)}
        <span class={RARITY_CLASSES[rarity].text}>{number(count)} {rarity}</span>
      {/each}
    </span>
  </div>
</div>
