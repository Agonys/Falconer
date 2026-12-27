<script lang="ts">
  import { isDragMove } from '@renderer/screens/map/isDragMove';
  import { actionBars } from '@renderer/stores/actionBars.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { isActionLocked } from '@shared/actionBar/isActionLocked';
  import { untrack } from 'svelte';
  import { toPickedAction } from './createRule';
  import { getActionId } from './describeRule';
  import { describeSlot } from './describeSlot';
  import { findCooldown } from './findCooldown';
  import type { HoveredSlot } from './HoveredSlot';
  import SkillDock from './SkillDock.svelte';
  import SlotTooltip from './SlotTooltip.svelte';

  interface Props {
    slotId: string;
    class?: string;
    /** A slot clicked without Shift (or one Shift can't switch): opens the skills window. */
    onSelect: (slot: number) => void;
  }

  let { slotId, class: className = '', onSelect }: Props = $props();

  const bar = $derived(ownViews.get(slotId, 'actionBar'));
  const hasBar = $derived(bar !== null);

  // What main has and the game's lists (rune and potion icons), without the window ever opened;
  // asked again once a bar arrives, since the lists can't be read before the character is in.
  $effect(() => {
    void hasBar;
    const id = slotId;
    untrack(() => actionBars.load(id));
  });

  const TICK_MS = 33;
  const cooldowns = $derived(ownViews.get(slotId, 'cooldowns'));
  let now = $state(Date.now());

  // Ticks only while something is cooling down.
  $effect(() => {
    if (!cooldowns) return;

    const all = [...Object.values(cooldowns.groups), ...Object.values(cooldowns.actions)];
    const lastEndsAt = Math.max(0, ...all.map((cooldown) => cooldown.endsAt));
    now = Date.now();
    if (lastEndsAt <= Date.now()) return;

    const timer = setInterval(() => {
      now = Date.now();
      if (now >= lastEndsAt) clearInterval(timer);
    }, TICK_MS);

    return () => clearInterval(timer);
  });

  const running = $derived(
    bar?.slots.map((rule) => rule && findCooldown(rule, actionBars.catalog, cooldowns, now)),
  );

  const tooltipId = $props.id();
  let hovered = $state.raw<HoveredSlot | null>(null);
  const tooltip = $derived.by(() => {
    const rule = hovered && bar?.slots[hovered.slot];
    if (!bar || !hovered || !rule) return null;

    return describeSlot(bar, hovered.slot, rule, actionBars.catalog, false);
  });

  /** Turns the slot on or off, as one message; false for a slot that can't be switched. */
  function toggle(slot: number): boolean {
    const rule = bar?.slots[slot];
    if (!bar || bar.managed || !rule) return false;

    const actionId = getActionId(rule);
    const listed = actionBars.catalog?.actions.find(({ id }) => id === actionId);
    if (listed && isActionLocked(listed, bar.player)) return false;

    const change = {
      action: toPickedAction(rule),
      conditions: rule.conditions,
      isEnabled: rule.enabled === false,
    };
    actionBars.edit(slotId, { slot, actionId, change });

    return true;
  }

  function clickSlot(slot: number, event: MouseEvent): void {
    if (event.shiftKey && toggle(slot)) return;

    hovered = null;
    onSelect(slot);
  }

  let pressedAt: { x: number; y: number } | null = null;
  let isDrag = false;

  function startPress(event: PointerEvent): void {
    pressedAt = { x: event.clientX, y: event.clientY };
    isDrag = false;
  }

  function movePress(event: PointerEvent): void {
    if (!pressedAt || event.buttons === 0) return;

    isDrag ||= isDragMove(event.clientX - pressedAt.x, event.clientY - pressedAt.y);
  }

  /** A press that moved is not a click; a key's click (`detail` 0) always is. */
  function dropDragClick(event: MouseEvent): void {
    if (isDrag && event.detail > 0) event.stopPropagation();
  }
</script>

<!-- The pointer can leave with the window, without a word to the slot. -->
<svelte:window onblur={() => (hovered = null)} />

{#if bar}
  <fieldset
    aria-label="Skill dock"
    class="m-0 min-w-0 rounded-lg border border-line bg-surface/90 p-1 select-none {className}"
    onpointerdown={startPress}
    onpointermove={movePress}
    onclickcapture={dropDragClick}
  >
    <SkillDock
      {bar}
      slots={bar.slots}
      isMoved={false}
      catalog={actionBars.catalog}
      selected={null}
      isOffStriped
      isSpellFilled
      cooldowns={running}
      onSelect={clickSlot}
      onHover={(next) => (hovered = next)}
      {tooltipId}
    />
    <SlotTooltip id={tooltipId} anchor={hovered?.button ?? null} content={tooltip} />
  </fieldset>
{/if}
