<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { MarketOffer } from '@shared/views/Market';
  import { formatMarketDate } from './formatMarketDate';
  import { TABLE_CLASSES } from './tableClasses';

  interface Props {
    offers: MarketOffer[];
    nameOf: (itemId: number | null, tier: number) => string;
  }

  let { offers, nameOf }: Props = $props();
</script>

{#if offers.length === 0}
  <p class="m-auto text-ink-muted">You have no listings.</p>
{:else}
  <div class="min-h-0 flex-1 overflow-auto">
    <table class={TABLE_CLASSES}>
      <thead>
        <tr><th>Type</th><th>Item</th><th>Amount</th><th>Piece price</th><th>Ends at</th></tr>
      </thead>
      <tbody>
        {#each offers as offer (offer.id)}
          <tr>
            <td class={offer.kind === 'sell' ? 'text-loss' : 'text-gain'}>
              {offer.kind === 'sell' ? 'Sell' : 'Buy'}
            </td>
            <td>{nameOf(offer.itemId, offer.tier)}</td>
            <td>{formatGoldAmount(offer.amount)}</td>
            <td class="text-gold">{formatGoldAmount(offer.piecePrice)}</td>
            <td class="text-ink-muted">{formatMarketDate(offer.endsAt)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
