<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { MarketOffer } from '@shared/views/Market';
  import AmountStepper from './AmountStepper.svelte';
  import DockActions from './DockActions.svelte';
  import { findMaxTaken } from './tradeRules';

  interface Props {
    offer: MarketOffer;
    gold: number | null;
    /** null: not said. */
    owned: number | null;
    onCancel: () => void;
  }

  let { offer, gold, owned, onCancel }: Props = $props();

  let amount = $state('1');

  const isBuying = $derived(offer.kind === 'sell');
  const max = $derived(findMaxTaken(offer, gold, owned));
  const total = $derived(Math.min(Number(amount), offer.amount) * offer.piecePrice);
</script>

<div class="flex flex-col gap-1.5">
  <AmountStepper
    label="Amount"
    title={isBuying ? 'Buy from' : 'Sell to'}
    strong={offer.who}
    bind:value={amount}
    {max}
    hasMax
  />
  <DockActions text={isBuying ? 'Confirm buy' : 'Confirm sell'} {onCancel}>
    <p class="text-xs">Total <span class="text-gold">{formatGoldAmount(total)} gp</span></p>
    {#if max === 0}
      <p class="text-xs text-loss">
        {#if isBuying}
          You can't afford any.
        {:else if offer.itemId === null}
          You have no coins to sell.
        {:else}
          None of these in your depot or backpack.
        {/if}
      </p>
    {/if}
    <p class="text-xs text-ink-muted">
      {isBuying ? 'Cheaper offers are served first.' : 'Higher bids are served first.'}
    </p>
  </DockActions>
</div>
