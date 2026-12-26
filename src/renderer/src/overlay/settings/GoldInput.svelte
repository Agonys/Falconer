<script lang="ts">
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import { formatGold, parseGold } from '@shared/settings/lootColors';

  interface Props {
    gold: number | null;
    label: string;
    placeholder: string;
    /** Shown red: the value is fine but the range isn't. */
    isWrong?: boolean;
    /** On Enter or leaving the field, with a value that reads. */
    onChange(gold: number | null): void;
  }

  let { gold, label, placeholder, isWrong = false, onChange }: Props = $props();

  let typed = $state<string | null>(null);
  const text = $derived(typed ?? formatGold(gold));
  const isUnreadable = $derived(typed !== null && Number.isNaN(parseGold(typed)));
</script>

<AmountInput
  allowsShorthand
  class={[
    'h-7 w-28 rounded-md border bg-surface-sunken px-2 text-right text-ink tabular-nums placeholder:text-ink-muted/60 focus:outline-none',
    isUnreadable || isWrong ? 'border-loss' : 'border-line-strong focus:border-focus',
  ]}
  bind:value={() => text, (next) => (typed = next)}
  {placeholder}
  aria-label={label}
  aria-invalid={isUnreadable || isWrong}
  title="Gold: 1500, 1.5k, 2kk or 3m; empty for no limit"
  onchange={() => {
    if (typed === null || isUnreadable) return;

    const next = parseGold(typed);
    typed = null;
    if (next !== gold) onChange(next);
  }}
  onkeydown={(event) => {
    if (event.key === 'Enter') event.currentTarget.blur();
  }}
/>
