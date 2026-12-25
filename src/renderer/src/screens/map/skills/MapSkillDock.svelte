<script lang="ts">
  import { isDragMove } from '@renderer/screens/map/isDragMove';
  import { actionBars } from '@renderer/stores/actionBars.svelte';
  import { untrack } from 'svelte';
  import { findCooldown } from './findCooldown';
  import SkillDock from './SkillDock.svelte';

  interface Props {
    slotId: string;
    class?: string;
    /** A slot clicked: opens the skills window on it. */
    onSelect: (slot: number) => void;
  }

  let { slotId, class: className = '', onSelect }: Props = $props();

  const bar = $derived(actionBars.get(slotId));
  const hasBar = $derived(bar !== null);

  // What main has and the game's lists (rune and potion icons), without the window ever opened;
  // asked again once a bar arrives, since the lists can't be read before the character is in.
  $effect(() => {
    void hasBar;
    const id = slotId;
    untrack(() => actionBars.load(id));
  });

  const TICK_MS = 100;
  const cooldowns = $derived(actionBars.cooldownsOf(slotId));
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
      cooldowns={running}
      {onSelect}
    />
  </fieldset>
{/if}
