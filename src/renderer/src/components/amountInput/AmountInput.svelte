<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import { editAmount } from './editAmount';
  import { groupAmount } from './groupAmount';
  import { ungroupAmount } from './ungroupAmount';

  interface Props extends Omit<HTMLInputAttributes, 'type' | 'value' | 'min' | 'max'> {
    /** Without separators: the field shows them, the caller never gets them. */
    value: string;
    /** Letters and a decimal point stay: "1.5kk". */
    allowsShorthand?: boolean;
    maxDigits?: number;
    /** With either, the arrow keys step by one; above `max` the field doesn't submit. */
    min?: number;
    max?: number;
  }

  let {
    value = $bindable(),
    allowsShorthand = false,
    maxDigits,
    min,
    max,
    onkeydown,
    ...rest
  }: Props = $props();

  let field: HTMLInputElement;
  const shown = $derived(groupAmount(ungroupAmount(value, allowsShorthand)));

  $effect(() => {
    const isTooHigh = max !== undefined && Number(value) > max;
    field.setCustomValidity(
      isTooHigh ? `Value must be ${groupAmount(String(max))} or less.` : '',
    );
  });

  function regroup(event: Event & { currentTarget: HTMLInputElement }): void {
    const input = event.currentTarget;
    const edited = editAmount({
      previous: shown,
      text: input.value,
      caret: input.selectionStart ?? input.value.length,
      inputType: event instanceof InputEvent ? event.inputType : '',
      allowsShorthand,
      maxDigits,
    });
    // Written only when it differs, so the browser's undo stays for short amounts.
    if (edited.text !== input.value) {
      input.value = edited.text;
      input.setSelectionRange(edited.caret, edited.caret);
    }
    value = ungroupAmount(edited.text, allowsShorthand);
  }

  function pressKey(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
    onkeydown?.(event);

    const isStepped = min !== undefined || max !== undefined;
    const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!isStepped || !direction) return;

    event.preventDefault();
    const stepped = Number(value) + direction;
    value = String(Math.max(min ?? 0, Math.min(max ?? Number.MAX_SAFE_INTEGER, stepped)));
  }
</script>

<input
  {...rest}
  bind:this={field}
  type="text"
  inputmode="numeric"
  value={shown}
  oninputcapture={regroup}
  onkeydown={pressKey}
/>
