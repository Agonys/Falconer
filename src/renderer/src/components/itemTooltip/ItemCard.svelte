<script lang="ts">
  import { itemDescriptions } from '@renderer/library/itemDescriptions.svelte';
  import { compareWithWorn } from './compareWithWorn';
  import { describeBadges } from './describeBadges';
  import { describeGauges } from './describeGauges';
  import { describeImbuements } from './describeImbuements';
  import { describeRequirement } from './describeRequirement';
  import { describeStats } from './describeStats';
  import { describeTierEffects } from './describeTierEffects';
  import { findCaution } from './findCaution';
  import ItemFooter from './ItemFooter.svelte';
  import ItemHeader from './ItemHeader.svelte';
  import ItemImbuements from './ItemImbuements.svelte';
  import ItemState from './ItemState.svelte';
  import ItemStatSections from './ItemStatSections.svelte';
  import type { TooltipItem } from './tooltipItem';
  import type { Wearer } from './wearerContext';

  interface Props {
    item: TooltipItem;
    name: string;
    wearer: Wearer | null;
    /** What a running duration counts down to. */
    nowMs: number;
  }

  let { item, name, wearer, nowMs }: Props = $props();

  const stats = $derived(item.stats);
  const count = $derived(item.count ?? 1);
  const rows = $derived(stats ? describeStats(stats) : null);
  // The forge only tiers what has a classification.
  const tierRows = $derived(
    stats?.slot && stats.classification > 0
      ? describeTierEffects(stats.slot, item.tier ?? 0)
      : [],
  );
  const imbuementRows = $derived(describeImbuements(item));
  const gauges = $derived(describeGauges(item, nowMs));
  const requirement = $derived(describeRequirement(item.requirement, wearer));
  const caution = $derived(findCaution(item.kindId));
  const description = $derived(itemDescriptions.get(item.kindId));
</script>

<ItemHeader
  itemId={item.itemId}
  {name}
  {count}
  tier={item.tier}
  badges={describeBadges(item)}
  verdict={compareWithWorn(item, wearer)}
  isUnmet={requirement.some(({ isUnmet }) => isUnmet)}
/>
{#if rows}
  <ItemStatSections {rows} {tierRows} tier={item.tier} />
{/if}
{#if imbuementRows.length > 0}
  <ItemImbuements rows={imbuementRows} />
{/if}
{#if gauges.length > 0 || item.isBound || item.max}
  <ItemState {gauges} isBound={item.isBound ?? false} max={item.max ?? null} />
{/if}
{#if requirement.length > 0}
  <p class="border-t border-line px-3 py-2 text-ink-muted">
    Requires
    {#each requirement as { text, isUnmet }, index (text)}
      {index > 0 ? ' · ' : ''}<span class={isUnmet ? 'text-loss' : undefined}
        >{text}{isUnmet ? ' ✕' : ''}</span
      >
    {/each}
  </p>
{/if}
<ItemFooter
  npcValue={item.npcValue}
  auctionValue={item.auctionValue}
  weight={(stats?.weight ?? 0) * count}
/>
{#if caution}
  <div class="border-t border-l-3 border-t-line border-l-loss bg-surface-sunken px-3 py-2 text-loss">
    <p class="font-bold">{caution.title}</p>
    <p>{caution.text}</p>
  </div>
{/if}
{#if description}
  <p class="border-t border-line px-3 pt-2 pb-2.5 whitespace-pre-line text-ink-muted italic">
    {description}
  </p>
{/if}
