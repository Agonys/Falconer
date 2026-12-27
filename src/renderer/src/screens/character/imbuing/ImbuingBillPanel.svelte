<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { type ImbuingBill, type ImbuingCost, toHours } from './buildImbuingBill';

  interface Props {
    bill: ImbuingBill;
    /** How many base hunting times fit. */
    multipliers: number[];
    baseDurationMs: number;
    useGoldTokens: boolean;
    protect: boolean;
    /** Onto an imbuement that is there already. */
    isAdding: boolean;
    isWaiting: boolean;
    onDuration: (times: number) => void;
    onPayment: (useGoldTokens: boolean) => void;
    onProtect: (protect: boolean) => void;
    onCostMenu: (cost: ImbuingCost, point: { x: number; y: number }) => void;
    onApply: () => void;
  }

  let {
    bill,
    multipliers,
    baseDurationMs,
    useGoldTokens,
    protect,
    isAdding,
    isWaiting,
    onDuration,
    onPayment,
    onProtect,
    onCostMenu,
    onApply,
  }: Props = $props();

  const PAYMENTS = [
    { useGoldTokens: false, label: 'Materials' },
    { useGoldTokens: true, label: 'Tokens' },
  ];

  function choiceClasses(isChosen: boolean): string {
    const colors = isChosen ? 'border-focus bg-surface-raised' : 'border-line-strong';

    return `min-h-7 flex-1 rounded border hover:border-focus ${colors}`;
  }

  function openMenu(event: MouseEvent, cost: ImbuingCost): void {
    event.preventDefault();
    // A click from the keyboard has no pointer: the menu opens at the row.
    const row = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const isPointer = event.clientX !== 0 || event.clientY !== 0;
    onCostMenu(cost, {
      x: isPointer ? event.clientX : row.left,
      y: isPointer ? event.clientY : row.bottom,
    });
  }
</script>

<fieldset class="flex gap-1" aria-label="Hunt time">
  {#each multipliers as times (times)}
    <button
      type="button"
      class={choiceClasses(bill.durationMultiplier === times)}
      aria-pressed={bill.durationMultiplier === times}
      onclick={() => onDuration(times)}
    >
      {toHours(baseDurationMs * times)}h
    </button>
  {/each}
</fieldset>
<fieldset class="flex gap-1" aria-label="Payment">
  {#each PAYMENTS as payment (payment.label)}
    <button
      type="button"
      class={choiceClasses(useGoldTokens === payment.useGoldTokens)}
      aria-pressed={useGoldTokens === payment.useGoldTokens}
      onclick={() => onPayment(payment.useGoldTokens)}
    >
      {payment.label}
    </button>
  {/each}
</fieldset>
<!-- Room for three, the most a bill has: nothing below moves between tiers. -->
<ul class="flex h-[13rem] flex-none flex-col gap-2.5 border-b border-line-strong pb-3">
  {#each bill.costs as cost (cost.itemId)}
    {@const isShort = cost.have < cost.need}
    <li>
      <button
        type="button"
        class={[
          'flex h-14 w-full items-center gap-3 rounded border px-3 text-left hover:border-focus',
          isShort ? 'border-loss' : 'border-line-strong',
        ]}
        title="Cyclopedia and Market"
        onclick={(event) => openMenu(event, cost)}
        oncontextmenu={(event) => openMenu(event, cost)}
      >
        <GameIcon src={itemIconUrl(cost.itemId)} fallback={Package} size={32} />
        <span class="min-w-0 flex-1 first-letter:uppercase">{cost.name}</span>
        <span class={['font-mono', isShort && 'text-loss']}>
          {Math.min(cost.have, cost.need)}/{cost.need}
        </span>
      </button>
    </li>
  {/each}
</ul>
<label class="flex items-center gap-2">
  <input
    type="checkbox"
    checked={protect}
    onchange={(event) => onProtect(event.currentTarget.checked)}
  />
  <span class="flex-1">Protection {bill.protectionPrice.toLocaleString()} gp</span>
  <b class={protect ? 'text-gain' : 'text-loss'}>{bill.successPercent}% success</b>
</label>
<button
  type="button"
  class="min-h-8 flex-none rounded border border-gain font-semibold text-gain disabled:border-line disabled:text-ink-muted"
  disabled={bill.blocked !== null || isWaiting}
  onclick={onApply}
>
  {isAdding ? `Add ${bill.hours}h` : 'Imbue'} · {bill.price.toLocaleString()} gp
</button>
<p class={['min-h-8', bill.blocked ? 'text-loss' : 'text-ink-muted']}>
  {bill.blocked ??
    (protect
      ? 'Protected: it lands for certain.'
      : `A failed attempt still consumes the gold and the ${useGoldTokens ? 'gold tokens' : 'materials'}.`)}
</p>
