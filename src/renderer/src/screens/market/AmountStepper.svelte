<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';

  interface Props {
    label: string;
    /** Said in the label's place, with `strong` in bold: whom the amount is for. */
    title?: string;
    strong?: string;
    /** Digits only; empty: nothing typed. */
    value: string;
    /** null: no limit. */
    max: number | null;
    placeholder?: string;
    /** With the "Max" button, which fills in `max`, or `maxFill` where that is given. */
    hasMax?: boolean;
    /** What "Max" fills in, when it is less than the most that may be typed. */
    maxFill?: number | null;
  }

  let { label, title, strong, value = $bindable(), max, placeholder, hasMax = false, maxFill }: Props =
    $props();

  const BUTTON_CLASSES =
    'h-7 min-w-7 flex-none rounded-md border border-line-strong px-2 text-xs hover:border-focus disabled:opacity-40 disabled:hover:border-line-strong';

  const amount = $derived(Number(value));
  const filled = $derived(maxFill === undefined ? max : maxFill);
  const isAtMax = $derived(max !== null && amount >= max);

  function step(by: number): void {
    const next = Math.max(1, amount + by);
    value = String(max === null ? next : Math.min(next, Math.max(1, max)));
  }

  /** Left too high, it goes down to what is allowed. */
  function clamp(): void {
    if (max !== null && amount > max) value = String(Math.max(1, max));
  }
</script>

<div class="flex flex-wrap items-center justify-end gap-1.5">
  <span class="mr-auto text-xs text-ink-muted">
    {#if title}{title} <strong class="text-ink">{strong}</strong>{:else}{label}{/if}
  </span>
  <button
    type="button"
    class={BUTTON_CLASSES}
    aria-label="{label}: one fewer"
    disabled={amount <= 1}
    onclick={() => step(-1)}
  >
    −
  </button>
  <AmountInput
    bind:value
    class="h-7 w-20 flex-none rounded-md border border-line-strong bg-surface px-2 text-center text-xs"
    aria-label={label}
    maxDigits={9}
    {placeholder}
    onblur={clamp}
  />
  <button
    type="button"
    class={BUTTON_CLASSES}
    aria-label="{label}: one more"
    disabled={isAtMax}
    onclick={() => step(1)}
  >
    +
  </button>
  <!-- Kept, unseen, without it: the rows of a form line up. -->
  <button
    type="button"
    class={[BUTTON_CLASSES, !hasMax && 'invisible']}
    disabled={filled === null || filled < 1}
    onclick={() => (value = String(filled))}
  >
    Max
  </button>
</div>
