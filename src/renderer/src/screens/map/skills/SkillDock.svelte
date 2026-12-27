<script lang="ts">
  import type { ActionBarView, ActionCatalog, ActionRule } from '@shared/views/ActionBar';
  import { toPickedAction } from './createRule';
  import { getActionId, getActionName } from './describeRule';
  import { describeSlot } from './describeSlot';
  import type { RunningCooldown } from './findCooldown';
  import { getActionIconUrl } from './getActionIconUrl';
  import type { HoveredSlot } from './HoveredSlot';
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
    onSelect: (slot: number, event: MouseEvent) => void;
    /** With it a filled slot has no native title: the caller shows its own tooltip. */
    onHover?: (hovered: HoveredSlot | null) => void;
    /** The id of that tooltip. */
    tooltipId?: string;
    /** Without it nothing can be dragged. */
    onMove?: (from: number, to: number) => void;
    /** Without it no saved action can be dropped. */
    onDropSaved?: (key: string, slot: number) => void;
    /** Draws a diagonal stripe across the slots whose rule is off. */
    isOffStriped?: boolean;
    /** Spell pictures fill their slot. */
    isSpellFilled?: boolean;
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
    onHover,
    tooltipId,
    onMove,
    onDropSaved,
    isOffStriped = false,
    isSpellFilled = false,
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

  /** A held back slot keeps its red border: hovered or selected adds a ring around it. */
  function getBorderClasses(slot: number): string {
    const isSelected = selected === slot;
    if (isBlocked(slot)) {
      return `border-2 border-loss ring-focus ${isSelected ? 'ring-2' : 'hover:ring-1'}`;
    }

    return `border hover:border-focus ${isSelected ? 'border-focus' : 'border-line-strong'}`;
  }

  function getTitle(slot: number, rule: ActionRule): string {
    const { name, conditions, isOff, blockedBy } = describeSlot(bar, slot, rule, catalog, isMoved);

    return [name, conditions.join(', '), isOff && 'Off', blockedBy].filter(Boolean).join('\n');
  }

  function hover(slot: number, event: Event): void {
    onHover?.(slots[slot] ? { slot, button: event.currentTarget as HTMLElement } : null);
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
    {@const isFilled = isSpellFilled && rule !== null && toPickedAction(rule).kind === 'spell'}
    <button
      type="button"
      class={[
        'relative grid h-11 min-w-0 place-items-center overflow-hidden rounded-md',
        getBorderClasses(slot),
        rule ? 'bg-surface-raised' : 'bg-surface-sunken',
      ]}
      aria-label="Slot {slot + 1}{rule ? `, ${nameOf(rule)}` : ', empty'}"
      aria-pressed={selected === null ? undefined : selected === slot}
      aria-describedby={rule ? tooltipId : undefined}
      title={rule ? (onHover ? undefined : getTitle(slot, rule)) : 'Assign action'}
      draggable={rule !== null && !bar.managed && onMove !== undefined}
      onclick={(event) => onSelect(slot, event)}
      onpointerenter={(event) => hover(slot, event)}
      onpointerleave={() => onHover?.(null)}
      onfocus={(event) => {
        // A focus that comes back by itself (a clicked slot, another window) shows nothing.
        if (event.currentTarget.matches(':focus-visible')) hover(slot, event);
      }}
      onblur={() => onHover?.(null)}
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
              class={[
                'pointer-events-none object-contain [image-rendering:pixelated]',
                isFilled ? 'absolute inset-0 size-full' : 'size-8 max-w-full',
              ]}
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
      <span
        class={[
          'absolute top-0 left-0.5 text-[9px]',
          isFilled ? 'text-white text-shadow-cooldown' : 'text-ink-muted',
        ]}
      >
        {slot + 1}
      </span>
      {#if cooldowns?.[slot]}
        <SkillCooldown cooldown={cooldowns[slot]} />
      {/if}
      {#if isBlocked(slot)}
        <!-- Last, so it stays over the cooldown shade, the off stripe and the dimmed icon. -->
        <svg
          class="pointer-events-none absolute right-px bottom-px h-3.5 w-[15px]"
          viewBox="0 0 15 14"
          aria-hidden="true"
        >
          <path
            class="fill-loss stroke-surface-sunken"
            d="M7.5 1 14 13H1Z"
            stroke-width="1.25"
            stroke-linejoin="round"
          />
          <path class="fill-white" d="M6.6 4.8h1.8v4.4H6.6zM6.6 10h1.8v1.8H6.6z" />
        </svg>
      {/if}
    </button>
  {/each}
</div>
