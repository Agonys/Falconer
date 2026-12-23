<script lang="ts">
  import DestinationButtons from '@renderer/components/DestinationButtons.svelte';
  import type { DispatchRow } from '@shared/dispatchLoot/buildDispatchRows';
  import { chooseNextDestination, whyCannotGo } from '@shared/dispatchLoot/chooseDestination';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';
  import ItemCell from './ItemCell.svelte';

  interface Props {
    row: DispatchRow;
    isInGuild: boolean;
    onMark: (destination: DispatchDestination | null) => void;
  }

  let { row, isInGuild, onMark }: Props = $props();

  const count = $derived(row.counts[row.destination]);
  /** Unmarked, nothing is counted: no gold either. */
  const description = $derived.by(() => {
    if (!row.isMarked) return `${count} not dispatched`;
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
    <span class="block truncate text-[11px] text-ink-muted">{description}</span>
  </button>
  {#if row.isMarked && row.destination === 'sell'}
    <span class="font-mono text-xs text-gold">
      {(count * (row.unitPrice ?? 0)).toLocaleString()} gp
    </span>
  {/if}
  <DestinationButtons
    active={row.isMarked ? row.destination : null}
    whyNot={(destination) => whyCannotGo(row, destination, isInGuild)}
    onChoose={onMark}
  />
</li>
