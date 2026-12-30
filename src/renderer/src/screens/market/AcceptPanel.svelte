<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { OfferTake } from '@shared/views/Market';
  import AmountStepper from './AmountStepper.svelte';
  import DockActions from './DockActions.svelte';
  import type { Fill } from './tradeRules';

  interface Props {
    side: 'sell' | 'buy';
    /** Digits only; empty: nothing typed. */
    amount: string;
    /** What the amount takes; empty: the offers don't hold that many. */
    fills: Fill[];
    /** The most the character can take, over all the offers of this side. */
    max: number;
    /** The most of it from the picked offer's own quantity: what "Max" fills in. */
    listingMax: number;
    gold: number | null;
    isInCity: boolean;
    onConfirm: (take: OfferTake) => void;
    onCancel: () => void;
  }

  let {
    side,
    amount = $bindable(),
    fills,
    max,
    listingMax,
    gold,
    isInCity,
    onConfirm,
    onCancel,
  }: Props = $props();

  const isBuying = $derived(side === 'sell');
  const worst = $derived(fills.at(-1)?.offer);
  const total = $derived(
    fills.reduce((sum, fill) => sum + fill.amount * fill.offer.piecePrice, 0),
  );
  /** A purchase reserves the worst price for every piece; the rest comes back at once. */
  const reserved = $derived(isBuying ? Number(amount) * (worst?.piecePrice ?? 0) : 0);
  const isShortOfGold = $derived(gold !== null && reserved > gold);
  const isAllowed = $derived(worst !== undefined && Number(amount) <= max && !isShortOfGold);

  function confirm(): void {
    if (worst) onConfirm({ offerId: worst.id, amount: Number(amount) });
  }
</script>

<div class="flex flex-col gap-1.5">
  <AmountStepper
    label="Amount"
    title={isBuying ? 'Buy from' : 'Sell to'}
    strong={fills.length > 1 ? `${fills.length} offers` : (fills[0]?.offer.who ?? '—')}
    bind:value={amount}
    {max}
    maxFill={listingMax}
    hasMax
  />
  <DockActions
    text={isBuying ? 'Confirm buy' : 'Confirm sell'}
    {onCancel}
    isBlocked={!isInCity || !isAllowed}
    onConfirm={confirm}
  >
    <p class="text-xs">
      Total <span class="text-gold">{formatGoldAmount(total)} gp</span>
      {#if fills.length > 1 && worst}
        <span class="text-ink-muted">
          · {isBuying ? 'up to' : 'down to'} {formatGoldAmount(worst.piecePrice)} gp each
        </span>
      {/if}
    </p>
    {#if !isInCity}
      <p class="text-xs text-loss">The market deals in the city. Head back to town to trade.</p>
    {:else if max === 0}
      <p class="text-xs text-loss">
        {#if isBuying}
          You can't afford any.
        {:else}
          You have none to sell.
        {/if}
      </p>
    {:else if isShortOfGold}
      <p class="text-xs text-loss">
        Not enough gold: {formatGoldAmount(reserved)} gp is reserved at the highest price, and the
        difference comes back at once.
      </p>
    {/if}
    <p class="text-xs text-ink-muted">
      {isBuying ? 'Cheaper offers are served first.' : 'Higher bids are served first.'}
    </p>
  </DockActions>
</div>
