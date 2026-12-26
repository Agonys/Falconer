<script lang="ts">
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import AmountInput from '@renderer/components/amountInput/AmountInput.svelte';
  import { groupAmount } from '@renderer/components/amountInput/groupAmount';
  import { ungroupAmount } from '@renderer/components/amountInput/ungroupAmount';
  import type { ActionCondition } from '@shared/views/ActionBar';
  import {
    type ActionKind,
    ALLY_COUNTS,
    changeAttribute,
    changeSubject,
    clampValue,
    getAttributeChoices,
    getOperatorChoices,
    getSubjectChoices,
    hasAllyCount,
    hasPercent,
    isFlag,
    stepValue,
  } from './allowedChecks';

  interface Props {
    kind: ActionKind;
    condition: ActionCondition;
    isReadOnly: boolean;
    onChange: (condition: ActionCondition) => void;
    onRemove: () => void;
  }

  let { kind, condition, isReadOnly, onChange, onRemove }: Props = $props();

  const FIELD_CLASSES =
    'h-7 rounded-md border border-line-strong bg-surface-raised px-1.5 text-xs disabled:opacity-60';

  function setValue(value: number): void {
    onChange({ ...condition, value: clampValue(condition, value) });
  }

  function setCount(count: number): void {
    const { count: _previous, ...rest } = condition;
    onChange(count > 1 ? { ...rest, count } : rest);
  }
</script>

<li class="flex flex-wrap items-center gap-1.5">
  <select
    class={FIELD_CLASSES}
    aria-label="Who"
    disabled={isReadOnly}
    value={condition.subject}
    onchange={(event) => onChange(changeSubject(kind, condition, event.currentTarget.value))}
  >
    {#each getSubjectChoices(kind) as choice (choice.value)}
      <option value={choice.value} disabled={choice.isDisabled}>{choice.label}</option>
    {/each}
  </select>
  <select
    class={FIELD_CLASSES}
    aria-label="What"
    disabled={isReadOnly}
    value={condition.attribute}
    onchange={(event) => onChange(changeAttribute(kind, condition, event.currentTarget.value))}
  >
    {#each getAttributeChoices(kind, condition.subject) as choice (choice.value)}
      <option value={choice.value} disabled={choice.isDisabled}>{choice.label}</option>
    {/each}
  </select>

  {#if !isFlag(condition)}
    <select
      class={FIELD_CLASSES}
      aria-label="Comparison"
      disabled={isReadOnly}
      value={condition.operator}
      onchange={(event) => onChange({ ...condition, operator: event.currentTarget.value })}
    >
      {#each getOperatorChoices(kind, condition.subject) as choice (choice.value)}
        <option value={choice.value} disabled={choice.isDisabled}>{choice.label}</option>
      {/each}
    </select>
    <div class="flex h-7 items-center rounded-md border border-line-strong bg-surface-raised">
      <button
        type="button"
        class="grid h-full w-6 place-items-center disabled:opacity-40"
        aria-label="Decrease value"
        disabled={isReadOnly}
        onclick={() => setValue(stepValue(condition, -1))}
      >
        <Minus size={12} aria-hidden="true" />
      </button>
      <AmountInput
        class="field-sizing-content min-w-12 bg-transparent px-1 text-center text-xs font-semibold"
        aria-label="Value"
        disabled={isReadOnly}
        value={String(condition.value)}
        onchange={(event) => {
          const typed = ungroupAmount(event.currentTarget.value);
          const value = clampValue(condition, Number(typed));
          // Shown as it is kept, also when the clamp leaves the value as it was.
          event.currentTarget.value = groupAmount(String(value));
          setValue(value);
        }}
      />
      <button
        type="button"
        class="grid h-full w-6 place-items-center disabled:opacity-40"
        aria-label="Increase value"
        disabled={isReadOnly}
        onclick={() => setValue(stepValue(condition, 1))}
      >
        <Plus size={12} aria-hidden="true" />
      </button>
    </div>
  {/if}

  {#if hasPercent(condition)}
    <label class="flex h-7 items-center gap-1 rounded-md border border-line-strong px-1.5">
      <input
        type="checkbox"
        class="accent-focus"
        disabled={isReadOnly}
        checked={condition.percent}
        onchange={(event) => onChange({ ...condition, percent: event.currentTarget.checked })}
      />
      %
    </label>
  {/if}

  {#if hasAllyCount(kind, condition)}
    <select
      class={FIELD_CLASSES}
      aria-label="How many allies"
      disabled={isReadOnly}
      value={condition.count ?? 1}
      onchange={(event) => setCount(Number(event.currentTarget.value))}
    >
      {#each ALLY_COUNTS as count (count)}
        <option value={count}>×{count}</option>
      {/each}
    </select>
  {/if}

  <button
    type="button"
    class="ml-auto grid size-7 place-items-center rounded-md text-ink-muted enabled:hover:text-loss disabled:opacity-40"
    aria-label="Remove condition"
    disabled={isReadOnly}
    onclick={onRemove}
  >
    <X size={14} aria-hidden="true" />
  </button>
</li>
