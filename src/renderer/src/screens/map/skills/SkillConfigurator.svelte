<script lang="ts">
  import Switch from '@renderer/overlay/settings/Switch.svelte';
  import { savedActions } from '@renderer/stores/savedActions.svelte';
  import { isSameSavedAction } from '@shared/actionBar/isSameSavedAction';
  import type { ActionCondition, ActionRule, CatalogAction } from '@shared/views/ActionBar';
  import { untrack } from 'svelte';
  import {
    type ActionKind,
    clampValue,
    createCondition,
    MAX_CONDITIONS,
  } from './allowedChecks';
  import ConditionRow from './ConditionRow.svelte';
  import { canIgnoreMonsters } from './canIgnoreMonsters';
  import { toPickedAction } from './createRule';
  import { describeCost, describeRequirements } from './describeAction';
  import IgnoredMonsters from './IgnoredMonsters.svelte';

  interface Props {
    slotId: string;
    kind: ActionKind;
    name: string;
    /** The game's list entry; absent without the list. */
    action: CatalogAction | undefined;
    iconUrl: string | null;
    rule: ActionRule;
    isReadOnly: boolean;
    /** The action picked can't be used yet. */
    isLocked: boolean;
    onSave: (
      conditions: ActionCondition[],
      isEnabled: boolean,
      excludedMonsters?: string[],
    ) => void;
    /** Keeps a copy of what the editor shows in Configured; nothing goes to the game. */
    onKeep: (
      conditions: ActionCondition[],
      isEnabled: boolean,
      excludedMonsters?: string[],
    ) => void;
    /** null: the slot is empty, or holds another action than the one shown. */
    onRemove: (() => void) | null;
  }

  let {
    slotId,
    kind,
    name,
    action,
    iconUrl,
    rule,
    isReadOnly,
    isLocked,
    onSave,
    onKeep,
    onRemove,
  }: Props = $props();

  const cost = $derived(action ? describeCost(action) : '');
  const requirements = $derived(action ? describeRequirements(action) : '');

  // The draft, from the rule as it was opened: the parent makes a new editor when it changes.
  const opened = untrack(() => rule);
  let nextKey = 0;
  let rows = $state.raw(opened.conditions.map((condition) => ({ key: nextKey++, condition })));
  let isEnabled = $state(opened.enabled !== false);
  let ignored = $state.raw(
    Array.isArray(opened.excludedMonsters) ? (opened.excludedMonsters as string[]) : [],
  );

  function add(): void {
    rows = [...rows, { key: nextKey++, condition: createCondition(kind) }];
  }

  /** The draft as it may be saved. */
  const conditions = $derived(
    rows.map(({ condition }) => ({
      ...condition,
      value: clampValue(condition, condition.value),
    })),
  );
  const excluded = $derived(canIgnoreMonsters(kind) ? ignored : undefined);
  const isKept = $derived(
    savedActions.list.some((saved) =>
      isSameSavedAction(saved, {
        action: toPickedAction(opened),
        conditions,
        isEnabled,
        excludedMonsters: excluded,
      }),
    ),
  );
</script>

<div class="flex flex-col gap-3">
  <div class="flex flex-col gap-1">
    <div class="flex items-center gap-2">
      {#if iconUrl}
        <img
          class="size-10 shrink-0 object-contain [image-rendering:pixelated]"
          src={iconUrl}
          alt=""
        />
      {/if}
      <div class="min-w-0">
        <h5 class="text-sm font-semibold">{name}</h5>
        {#if cost}<p class="text-ink-muted">{cost}</p>{/if}
      </div>
      <div class="ml-auto flex shrink-0 items-center gap-1.5">
        <span aria-hidden="true">Enabled</span>
        <Switch
          label="Enabled"
          isOn={isEnabled}
          isDisabled={isReadOnly}
          onToggle={(next) => {
            isEnabled = next;
          }}
        />
      </div>
    </div>
    {#if requirements}<p class="text-gold">Requires: {requirements}</p>{/if}
    {#if isLocked}<p class="text-loss">You can't use this yet.</p>{/if}
    {#if action?.description}<p>{action.description}</p>{/if}
  </div>

  <div class="flex flex-col gap-2 rounded-md border border-line p-2">
    {#if canIgnoreMonsters(kind)}
      <div class="border-b border-line pb-2">
        <IgnoredMonsters
          {slotId}
          {ignored}
          {isReadOnly}
          onChange={(next) => {
            ignored = next;
          }}
        />
      </div>
    {/if}
    <p class="font-semibold">Fires when</p>
    {#if rows.length === 0}
      <p class="text-ink-muted">No conditions: fires whenever it can.</p>
    {:else}
      <ul class="flex flex-col gap-1.5">
        {#each rows as row (row.key)}
          <ConditionRow
            {kind}
            condition={row.condition}
            {isReadOnly}
            onChange={(condition) => {
              rows = rows.map((other) => (other.key === row.key ? { ...row, condition } : other));
            }}
            onRemove={() => {
              rows = rows.filter((other) => other.key !== row.key);
            }}
          />
        {/each}
      </ul>
    {/if}
    <button
      type="button"
      class="self-start text-focus disabled:opacity-40"
      disabled={isReadOnly || rows.length >= MAX_CONDITIONS}
      onclick={add}
    >
      + Add condition
    </button>
  </div>

  <div
    class="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-surface py-2"
  >
    {#if onRemove}
      <button
        type="button"
        class="mr-auto text-loss disabled:opacity-40"
        disabled={isReadOnly}
        onclick={onRemove}
      >
        Remove from the bar
      </button>
    {/if}
    <button
      type="button"
      class="text-focus disabled:opacity-40"
      disabled={isKept}
      title="Keeps a copy in the Configured sidebar, to put in any set"
      onclick={() => onKeep(conditions, isEnabled, excluded)}
    >
      {isKept ? 'In Configured' : 'Add to Configured'}
    </button>
    <button
      type="button"
      class="min-h-8 rounded-md border border-focus px-4 text-xs font-semibold enabled:hover:bg-focus/15 disabled:opacity-40"
      disabled={isReadOnly || isLocked}
      onclick={() => onSave(conditions, isEnabled, excluded)}
    >
      Save
    </button>
  </div>
</div>
