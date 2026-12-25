<script lang="ts">
  import type { ActionBarView, ActionCatalog, ActionRule } from '@shared/views/ActionBar';
  import { getActionKind } from './allowedChecks';
  import { toPickedAction } from './createRule';
  import { describeRule, getActionId, getActionName } from './describeRule';
  import type { RunningCooldown } from './findCooldown';
  import { getActionIconUrl } from './getActionIconUrl';
  import SkillCooldown from './SkillCooldown.svelte';
  import { SAVED_ACTION_DRAG_TYPE } from './savedActionDragType';

  interface Props {
    bar: ActionBarView;
    /** What each slot shows: the bar's rules, moved while an order isn't saved. */
    slots: (ActionRule | null)[];
    /** An order isn't saved: the game's `blocked` marks don't hold for it. */
    isMoved: boolean;
    catalog: ActionCatalog | null;
    /** null: no slot is marked. */
    selected: number | null;
    onSelect: (slot: number) => void;
    /** Without it nothing can be dragged. */
    onMove?: (from: number, to: number) => void;
    /** Without it no saved action can be dropped. */
    onDropSaved?: (key: string, slot: number) => void;
    /** Draws a diagonal stripe across the slots whose rule is off. */
    isOffStriped?: boolean;
    /** By slot: what its action still waits for. */
    cooldowns?: (RunningCooldown | null)[];
  }

  let {
    bar,
    slots,
    isMoved,
    catalog,
    selected,
    onSelect,
    onMove,
    onDropSaved,
    isOffStriped = false,
    cooldowns,
  }: Props = $props();

  /** The slot a drag started on; null without one, so nothing else dropped here counts. */
  let dragged = $state<number | null>(null);

  function nameOf(rule: ActionRule): string {
    return getActionName(getActionId(rule), catalog);
  }

  function isBlocked(slot: number): boolean {
    return !isMoved && bar.blocked.some((blocked) => blocked.slot === slot);
  }

  function getTitle(slot: number, rule: ActionRule): string {
    const blocker = isMoved ? undefined : bar.blocked.find((blocked) => blocked.slot === slot);
    const blockerRule = blocker ? bar.slots[blocker.by] : null;

    return [
      nameOf(rule),
      describeRule(getActionKind(rule, catalog), rule),
      rule.enabled === false && 'Off',
      blockerRule && `${nameOf(blockerRule)} goes first: same cooldown`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  function dragOver(event: DragEvent): void {
    const isSaved =
      onDropSaved !== undefined && event.dataTransfer?.types.includes(SAVED_ACTION_DRAG_TYPE);
    if (dragged !== null || isSaved) event.preventDefault();
  }

  function drop(event: DragEvent, slot: number): void {
    event.preventDefault();
    const savedKey = event.dataTransfer?.getData(SAVED_ACTION_DRAG_TYPE);
    if (savedKey) {
      onDropSaved?.(savedKey, slot);

      return;
    }
    if (dragged !== null && dragged !== slot) onMove?.(dragged, slot);
    dragged = null;
  }
</script>

<div class="grid grid-cols-10 gap-1">
  {#each slots as rule, slot (slot)}
    {@const iconUrl = rule && getActionIconUrl(toPickedAction(rule), catalog)}
    <button
      type="button"
      class={[
        'relative grid h-11 min-w-0 place-items-center overflow-hidden rounded-md border hover:border-focus',
        selected === slot ? 'border-focus' : 'border-line-strong',
        rule ? 'bg-surface-raised' : 'bg-surface-sunken',
      ]}
      aria-label="Slot {slot + 1}{rule ? `, ${nameOf(rule)}` : ', empty'}"
      aria-pressed={selected === null ? undefined : selected === slot}
      title={rule ? getTitle(slot, rule) : 'Assign action'}
      draggable={rule !== null && !bar.managed && onMove !== undefined}
      onclick={() => onSelect(slot)}
      ondragstart={(event) => {
        dragged = slot;
        event.dataTransfer?.setData('text/plain', String(slot));
      }}
      ondragover={dragOver}
      ondrop={(event) => drop(event, slot)}
      ondragend={() => (dragged = null)}
    >
      {#if rule}
        <span class={['grid size-full place-items-center', rule.enabled === false && 'opacity-35']}>
          {#if iconUrl}
            <img
              class="pointer-events-none size-8 max-w-full object-contain [image-rendering:pixelated]"
              src={iconUrl}
              alt=""
            />
          {:else}
            <span class="px-0.5 text-[9px] leading-tight">{nameOf(rule)}</span>
          {/if}
        </span>
      {:else}
        <span class="text-ink-muted" aria-hidden="true">+</span>
      {/if}
      {#if isOffStriped && rule?.enabled === false}
        <span class="pointer-events-none absolute inset-0 bg-off-stripe" aria-hidden="true"></span>
      {/if}
      <span class="absolute top-0 left-0.5 text-[9px] text-ink-muted">{slot + 1}</span>
      {#if isBlocked(slot)}
        <span class="absolute right-0.5 bottom-0.5 size-1.5 rounded-full bg-gold"></span>
      {/if}
      {#if cooldowns?.[slot]}
        <SkillCooldown cooldown={cooldowns[slot]} />
      {/if}
    </button>
  {/each}
</div>
