<script lang="ts">
  import { marketClicks } from '@renderer/clicks/marketClicks';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type {
    MarketBook,
    MarketOffer,
    MarketResult,
    MarketSummary,
    OfferTake,
  } from '@shared/views/Market';
  import { untrack } from 'svelte';
  import AcceptPanel from './AcceptPanel.svelte';
  import CreatePanel from './CreatePanel.svelte';
  import OfferTable from './OfferTable.svelte';
  import {
    findAmountLimit,
    findListingMax,
    findMaxTaken,
    listTakeable,
    planFill,
  } from './tradeRules';

  interface Props {
    slotId: string;
    result: MarketResult | null;
    book: MarketBook;
    tier: number;
    name: string;
    summary: MarketSummary;
    gold: number | null;
    isPremium: boolean | null;
    /** null: not said. */
    owned: number | null;
  }

  let { slotId, result, book, tier, name, summary, gold, isPremium, owned }: Props = $props();

  type Side = MarketOffer['kind'];

  /** The one panel open: an offer picked to take, or a new offer's form. */
  let dock = $state.raw<{ side: Side; offerId: string | null } | null>(null);

  /** The amount of the accept panel; digits only. */
  let typed = $state('1');

  // Best priced first on both sides: the order in which offers are taken.
  const buyOffers = $derived(
    book.buyOffers
      .filter((offer) => offer.tier === tier)
      .sort((a, b) => b.piecePrice - a.piecePrice),
  );
  const sellOffers = $derived(
    book.sellOffers
      .filter((offer) => offer.tier === tier)
      .sort((a, b) => a.piecePrice - b.piecePrice),
  );
  const sides = $derived([
    { side: 'buy' as const, title: 'Buy offers', who: 'Buyer', dot: 'bg-gain', offers: buyOffers },
    { side: 'sell' as const, title: 'Sell offers', who: 'Seller', dot: 'bg-loss', offers: sellOffers },
  ]);
  /** Gone from the book (taken, or run out): its panel goes with it. */
  const picked = $derived(
    [...buyOffers, ...sellOffers].find((offer) => offer.id === dock?.offerId) ?? null,
  );
  const openSide = $derived(dock && (dock.offerId === null || picked) ? dock.side : null);

  const takeable = $derived(
    picked ? listTakeable(picked.kind === 'sell' ? sellOffers : buyOffers) : [],
  );
  const maxTaken = $derived(findMaxTaken(takeable, gold, owned));
  const fills = $derived(planFill(takeable, Number(typed)));
  const takenIds = $derived(fills.map((fill) => fill.offer.id));

  /** Why a new offer of this side can't be made; null: it can. */
  function lockedReason(side: Side): string | null {
    if (book.itemId === null && findAmountLimit(isPremium) <= 10)
      return 'Only premium accounts can list Huntera Coins.';
    if (side === 'sell' && owned === 0) return 'You have none to sell.';

    return null;
  }

  // A new offer's answer is said here; an accept's is a card over the pane (`marketNotices`).
  /** The answers from before this item or form aren't about it. */
  let seenSeq = $state(untrack(() => result?.seq ?? 0));
  const answer = $derived(result?.action === 'create' && result.seq > seenSeq ? result : null);
  const isInCity = $derived(workspace.inGame[slotId]?.isInCity ?? false);

  /** The player's "Create offer": one message, and the form closes, as the traders' panel. */
  function create(
    kind: Side,
    offer: { amount: number; piecePrice: number; isAnonymous: boolean },
  ): void {
    marketClicks.createOffer(slotId, { ...offer, kind, itemId: book.itemId, tier });
    dock = null;
  }

  /** The player's "Confirm buy" or "Confirm sell": one message, and the panel closes. */
  function accept(take: OfferTake): void {
    marketClicks.acceptOffer(slotId, take);
    dock = null;
  }

  function toggleForm(side: Side): void {
    seenSeq = result?.seq ?? 0;
    const isOpen = dock?.side === side && dock.offerId === null;
    dock = isOpen ? null : { side, offerId: null };
  }

  function pick({ id, kind }: MarketOffer): void {
    seenSeq = result?.seq ?? 0;
    if (dock?.offerId === id) {
      dock = null;
      return;
    }

    // Always from one, whatever the row: a larger trade is the player's own choice.
    typed = '1';
    // A sell offer stands in the sell column, and so on: the panel opens under it.
    dock = { side: kind, offerId: id };
  }
</script>

<!--
  Side by side from 560 px, else one over the other; there an open panel takes the whole height,
  as neither card would have room beside it.
-->
<div class="@container flex min-h-0 flex-1 flex-col gap-1.5">
  {#if answer}
    <p class={['flex-none text-xs', answer.isDone ? 'text-gain' : 'text-loss']} role="status">
      {answer.message}
    </p>
  {/if}
  <div class="flex min-h-0 flex-1 flex-col gap-1.5 @min-[560px]:flex-row">
    {#each sides as { side, title, who, dot, offers } (side)}
      {@const locked = lockedReason(side)}
      <section
        class={[
          'min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line',
          '@min-[560px]:flex',
          openSide === null || openSide === side ? 'flex' : 'hidden',
        ]}
        aria-label={title}
      >
        <header
          class="flex h-9 flex-none items-center gap-1.5 border-b border-line bg-surface-raised px-2"
        >
          <span class={['size-1.5 flex-none rounded-full', dot]} aria-hidden="true"></span>
          <h4 class="mr-auto truncate text-[11px] font-bold tracking-wide uppercase">{title}</h4>
          <button
            type="button"
            class="h-6 flex-none rounded-md border border-line-strong px-2.5 text-xs font-bold hover:border-focus disabled:text-ink-muted disabled:hover:border-line-strong"
            disabled={locked !== null}
            title={locked}
            aria-pressed={openSide === side && !picked}
            onclick={() => toggleForm(side)}
          >
            {side === 'buy' ? '+ Buy order' : '+ Sell'}
          </button>
        </header>
        <OfferTable
          {offers}
          {who}
          pickedId={picked?.id ?? null}
          takenIds={openSide === side && picked ? takenIds : []}
          onPick={pick}
        />
        {#if openSide === side}
          <div
            class="max-h-full flex-none overflow-auto border-t border-focus bg-surface-raised p-2"
          >
            {#if picked}
              <AcceptPanel
                {side}
                bind:amount={typed}
                {fills}
                max={maxTaken}
                listingMax={findListingMax(picked, maxTaken)}
                {gold}
                {isInCity}
                onConfirm={accept}
                onCancel={() => (dock = null)}
              />
            {:else}
              {#key side}
                <CreatePanel
                  {side}
                  {name}
                  {buyOffers}
                  {sellOffers}
                  {summary}
                  {gold}
                  {isPremium}
                  {owned}
                  {isInCity}
                  onConfirm={(offer) => create(side, offer)}
                  onCancel={() => (dock = null)}
                />
              {/key}
            {/if}
          </div>
        {/if}
      </section>
    {/each}
  </div>
</div>
