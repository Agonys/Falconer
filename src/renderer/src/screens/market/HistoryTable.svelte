<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { MarketHistoryEntry } from '@shared/views/Market';
  import { formatMarketDate } from './formatMarketDate';
  import { TABLE_CLASSES } from './tableClasses';

  interface Props {
    entries: MarketHistoryEntry[];
    nameOf: (itemId: number | null, tier: number) => string;
  }

  let { entries, nameOf }: Props = $props();
</script>

{#if entries.length === 0}
  <p class="m-auto text-ink-muted">No history yet.</p>
{:else}
  <div class="min-h-0 flex-1 overflow-auto">
    <table class={TABLE_CLASSES}>
      <thead>
        <tr>
          <th>Date</th><th>Outcome</th><th>Item</th><th>Amount</th><th>Piece price</th><th>Total</th>
        </tr>
      </thead>
      <tbody>
        {#each entries as entry, index (index)}
          <tr>
            <td class="text-ink-muted">{formatMarketDate(entry.at)}</td>
            <td class="capitalize">{entry.state}</td>
            <td>{nameOf(entry.itemId, entry.tier)}</td>
            <td>{formatGoldAmount(entry.amount)}</td>
            <td class="text-gold">{formatGoldAmount(entry.piecePrice)}</td>
            <td class="text-gold">{formatGoldAmount(entry.amount * entry.piecePrice)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
