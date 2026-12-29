<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { MarketOffer, MarketSummary } from '@shared/views/Market';
  import AmountStepper from './AmountStepper.svelte';
  import DockActions from './DockActions.svelte';
  import {
    findAmountLimit,
    findCrossedPrice,
    findListingFee,
    findMaxBuyAmount,
    isOfferAllowed,
    MAX_PIECE_PRICE,
  } from './tradeRules';

  interface Props {
    /** A sell offer or a buy order. */
    side: MarketOffer['kind'];
    name: string;
    buyOffers: MarketOffer[];
    sellOffers: MarketOffer[];
    summary: MarketSummary;
    gold: number | null;
    isPremium: boolean | null;
    owned: number | null;
    isInCity: boolean;
    onConfirm: (offer: { amount: number; piecePrice: number; isAnonymous: boolean }) => void;
    onCancel: () => void;
  }

  let {
    side,
    name,
    buyOffers,
    sellOffers,
    summary,
    gold,
    isPremium,
    owned,
    isInCity,
    onConfirm,
    onCancel,
  }: Props = $props();

  let price = $state('');
  let amount = $state('');
  let isAnonymous = $state(false);

  const limit = $derived(findAmountLimit(isPremium));
  const max = $derived.by(() => {
    if (side === 'sell') return Math.min(owned ?? limit, limit);
    // A buy order's limit depends on its price; without premium it is known before.
    if (Number(price) > 0) return findMaxBuyAmount(Number(price), gold, limit, summary);

    return isPremium === false ? limit : null;
  });
  const total = $derived(Number(price) * Number(amount));
  const fee = $derived(findListingFee(total, summary));
  const crossed = $derived(findCrossedPrice(side, Number(price), buyOffers, sellOffers));
  const isFull = $derived(summary.myOfferCount >= summary.offerLimit);
  const isShort = $derived(gold !== null && gold < (side === 'sell' ? fee : total + fee));
  const isAllowed = $derived(
    isOfferAllowed({
      amount: Number(amount),
      piecePrice: Number(price),
      // A buy order with no price yet has no most: the price is missing anyway.
      maxAmount: max,
      crossedPrice: crossed,
      isFull,
      isShortOfGold: isShort,
    }),
  );

  function confirm(): void {
    onConfirm({ amount: Number(amount), piecePrice: Number(price), isAnonymous });
  }
</script>

<div class="flex flex-col gap-1.5">
  <p class="truncate text-xs font-bold">{side === 'sell' ? 'Sell' : 'Buy'} {name}</p>
  <AmountStepper
    label="Piece price"
    bind:value={price}
    max={MAX_PIECE_PRICE}
    placeholder="gold each"
  />
  <AmountStepper
    label="Amount"
    bind:value={amount}
    {max}
    hasMax
    placeholder={side === 'sell' && max !== null ? `up to ${formatGoldAmount(max)}` : '0'}
  />
  {#if total > 0 && crossed !== null}
    <p class="text-[11px] text-loss">
      {#if side === 'sell'}
        A buy order already pays {formatGoldAmount(crossed)} gold each — sell into it instead of
        listing for less.
      {:else}
        A sell offer already asks only {formatGoldAmount(crossed)} gold each — buy from it instead
        of offering more.
      {/if}
    </p>
  {:else if total > 0}
    <p class="text-[11px]">
      {#if side === 'sell'}
        You receive <span class="text-gold">{formatGoldAmount(total)} gold</span> when it sells ·
        <span class="text-gold">{formatGoldAmount(fee)} gold</span> fee now.
      {:else}
        You escrow <span class="text-gold">{formatGoldAmount(total)} gold</span> now, plus a
        <span class="text-gold">{formatGoldAmount(fee)} gold</span> fee.
      {/if}
    </p>
  {:else}
    <p class="text-[11px] text-ink-muted">Fee and totals appear once amount and price are set.</p>
  {/if}
  {#if isFull}
    <p class="text-[11px] text-loss">You already have {summary.offerLimit} offers running.</p>
  {:else if total > 0 && isShort}
    <p class="text-[11px] text-loss">You don't have the gold for it.</p>
  {/if}
  {#if !isInCity}
    <p class="text-[11px] text-loss">The market trades in the city: head back to town.</p>
  {/if}
  <DockActions
    text="Create offer"
    onConfirm={confirm}
    isBlocked={!isInCity || !isAllowed}
    {onCancel}
  >
    <label class="flex items-center gap-1.5 text-xs">
      <input type="checkbox" bind:checked={isAnonymous} />Anonymous
    </label>
  </DockActions>
</div>
