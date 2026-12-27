<script lang="ts">
  import { formatGoldAmount } from '@renderer/screens/prey/formatGoldAmount';
  import type { TraderTrade } from '@shared/views/Market';
  import AmountStepper from './AmountStepper.svelte';
  import DockActions from './DockActions.svelte';
  import type { TraderRow } from './listTraderRows';

  interface Props {
    type: TraderTrade['type'];
    row: TraderRow;
    /** null: no limit known. */
    max: number | null;
    isInCity: boolean;
    onConfirm: (trade: TraderTrade) => void;
    onCancel: () => void;
  }

  let { type, row, max, isInCity, onConfirm, onCancel }: Props = $props();

  const isSelling = $derived(type === 'shop-sell');
  // As the game's page: a sale starts at all that is carried, a purchase at one.
  // svelte-ignore state_referenced_locally -- the panel is built anew for another row or side
  let typed = $state(String(type === 'shop-sell' ? row.count : 1));
  const amount = $derived(max === null ? Number(typed) : Math.min(Number(typed), max));
  const total = $derived.by(() => {
    const { currency, extraCosts } = row.offer;
    const paid = `${formatGoldAmount(row.price * amount)} ${currency ? `× ${currency.name}` : 'gp'}`;
    const extras = extraCosts.map(
      ({ count, name }) => ` + ${formatGoldAmount(count * amount)} × ${name}`,
    );

    return paid + extras.join('');
  });
  const text = $derived(
    isSelling ? 'Confirm sell' : row.offer.extraCosts.length ? 'Confirm upgrade' : 'Confirm buy',
  );
</script>

<div class="flex flex-col gap-1.5">
  <AmountStepper
    label="Amount"
    title={isSelling ? 'Sell' : 'Buy'}
    strong={row.offer.stats.name}
    bind:value={typed}
    {max}
    hasMax
  />
  <DockActions
    {text}
    {onCancel}
    isBlocked={!isInCity || amount < 1}
    onConfirm={() => onConfirm({ type, itemId: row.offer.itemId, amount })}
  >
    <p class="text-xs">Total <span class="text-gold">{total}</span></p>
    {#if !isInCity}
      <p class="text-xs text-loss">The traders deal in the city. Head back to town to trade.</p>
    {:else if max === 0}
      <p class="text-xs text-loss">You can't afford any.</p>
    {/if}
  </DockActions>
</div>
