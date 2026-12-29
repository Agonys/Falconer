<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { MarketOffer } from '@shared/views/Market';
  import { formatMarketDate } from './formatMarketDate';

  interface Props {
    offers: MarketOffer[];
    /** `Buyer` or `Seller`. */
    who: string;
    pickedId: string | null;
    /** The offers the open panel's amount takes from. */
    takenIds: string[];
    /** A click on a row of someone else's offer. */
    onPick: (offer: MarketOffer) => void;
  }

  let { offers, who, pickedId, takenIds, onPick }: Props = $props();

  const HEAD_CLASSES =
    'sticky top-0 border-b border-line bg-surface px-2 py-1 text-[11px] font-normal text-ink-muted';
  const CELL_CLASSES = 'border-b border-line px-2 py-1.5';
  const NUMBER_CLASSES = `${CELL_CLASSES} text-right whitespace-nowrap`;

  function rowClasses({ id, isMine }: MarketOffer): string {
    // No stripe on it: `even:` would win over the selected fill.
    if (id === pickedId || takenIds.includes(id)) return 'cursor-pointer bg-line';

    const stripe = 'even:bg-surface-raised/70';

    return isMine ? `${stripe} text-ink-muted` : `${stripe} cursor-pointer hover:bg-line`;
  }
</script>

<div class="min-h-0 flex-1 overflow-auto">
  <!-- Separate borders: a collapsed one doesn't stay with the sticky header. -->
  <table class="w-full border-separate border-spacing-0 text-xs tabular-nums">
    <thead>
      <tr>
        <th class="{HEAD_CLASSES} w-[34%] text-left">{who}</th>
        <th class="{HEAD_CLASSES} w-[16%] text-right">Qty</th>
        <th class="{HEAD_CLASSES} w-[21%] text-right">Price</th>
        <th class="{HEAD_CLASSES} w-[29%] text-right">Total</th>
      </tr>
    </thead>
    <tbody>
      {#each offers as offer (offer.id)}
        <tr
          class={rowClasses(offer)}
          title="Ends at {formatMarketDate(offer.endsAt)}"
          onclick={() => !offer.isMine && onPick(offer)}
        >
          <!-- The one column that gives way, so the numbers are never cut. -->
          <td class="{CELL_CLASSES} max-w-0 truncate">
            {#if offer.isMine}
              {offer.who} (you)
            {:else}
              <!-- The keyboard's way in: its click reaches the row. -->
              <button type="button" aria-pressed={offer.id === pickedId}>{offer.who}</button>
            {/if}
          </td>
          <td class={NUMBER_CLASSES}>{formatGoldAmount(offer.amount)}</td>
          <td class={[NUMBER_CLASSES, 'text-gold']}>
            {formatGoldAmount(offer.piecePrice)}
          </td>
          <td class={[NUMBER_CLASSES, 'text-gold']}>
            {formatGoldAmount(offer.amount * offer.piecePrice)}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  {#if offers.length === 0}
    <p class="px-2 py-1.5 text-xs text-ink-muted">
      {who === 'Seller' ? 'Nobody is selling.' : 'Nobody is buying.'}
    </p>
  {/if}
</div>
