<script lang="ts">
  import { DISPATCH_DESTINATIONS, type DispatchRow } from '@shared/dispatchLoot/buildDispatchRows';
  import { chooseNextDestination, whyCannotGo } from '@shared/dispatchLoot/chooseDestination';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';
  import ItemCell from './ItemCell.svelte';

  interface Props {
    row: DispatchRow;
    isInGuild: boolean;
    onMark: (destination: DispatchDestination | null) => void;
  }

  let { row, isInGuild, onMark }: Props = $props();

  const LABELS: Record<DispatchDestination, string> = {
    sell: 'Sell',
    depot: 'Depot',
    guild: 'Guild',
  };
  const HINTS: Record<DispatchDestination, string> = {
    sell: 'Sold at the city shop',
    depot: 'Carried to your depot',
    guild: 'Delivered to the guild bank',
  };

  const count = $derived(row.counts[row.destination]);
  const description = $derived.by(() => {
    if (row.destination === 'depot') return `${count} to your depot`;
    if (row.destination === 'guild') return `${count} to the guild bank`;

    return `${count} × ${(row.unitPrice ?? 0).toLocaleString()} gp`;
  });
</script>

<li
  class={[
    'flex items-center gap-2 rounded-md border p-1',
    row.isMarked ? 'border-line-strong bg-surface-raised' : 'border-line',
  ]}
>
  <ItemCell item={{ ...row.item, count: Math.max(count, 1) }} />
  <button
    type="button"
    class="min-w-0 flex-1 text-left"
    aria-pressed={row.isMarked}
    onclick={() => onMark(chooseNextDestination(row, isInGuild))}
  >
    <span class="block truncate text-xs font-semibold">{row.item.stats.name}</span>
    <span class="block text-[11px] text-ink-muted">{description}</span>
  </button>
  {#if row.destination === 'sell'}
    <span class="font-mono text-xs text-gold">
      {(count * (row.unitPrice ?? 0)).toLocaleString()} gp
    </span>
  {/if}
  <fieldset class="flex flex-none gap-0.5" aria-label="Destination">
    {#each DISPATCH_DESTINATIONS as destination (destination)}
      {@const isActive = row.isMarked && row.destination === destination}
      {@const reason = whyCannotGo(row, destination, isInGuild)}
      <button
        type="button"
        class={[
          'min-h-7 rounded border px-1.5 text-[11px] enabled:hover:border-focus disabled:opacity-40',
          isActive ? 'border-focus bg-line text-ink' : 'border-line text-ink-muted',
        ]}
        aria-pressed={isActive}
        disabled={reason !== null && !isActive}
        title={reason ?? HINTS[destination]}
        onclick={() => onMark(isActive ? null : destination)}
      >
        {LABELS[destination]}
      </button>
    {/each}
  </fieldset>
</li>
