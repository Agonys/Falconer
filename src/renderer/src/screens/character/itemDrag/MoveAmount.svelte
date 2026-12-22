<script lang="ts">
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import { untrack } from 'svelte';
  import { type AmountChoice, countChosen, toChoice } from './countChosen';

  interface Props {
    /** As it is now: its count can change while the window is open. */
    item: SheetItem;
    onMove: (count: number) => void;
    onClose: () => void;
  }

  let { item, onMove, onClose }: Props = $props();

  // All of it at first, as in the game's own window.
  let choice = $state<AmountChoice>('all');
  const count = $derived(countChosen(choice, item.count));
  let slider = $state<HTMLInputElement>();
  let bounds = $state({ top: 0, left: 0, width: 0, height: 0 });
  let pane: Element = document.documentElement;

  function measure(): void {
    const { top, left, width, height } = pane.getBoundingClientRect();
    bounds = { top, left, width, height };
  }

  /** In the top layer, over the pane alone: its neighbours may be game views, drawn over the page. */
  function show(backdrop: HTMLDivElement): void {
    untrack(() => {
      pane = backdrop.closest('[data-screen-scroll]') ?? document.documentElement;
      measure();
      backdrop.showPopover();
      slider?.focus({ preventScroll: true });
    });
  }

  function choose(chosen: number): void {
    choice = toChoice(chosen, item.count);
  }

  function pressKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      onClose();
      return;
    }
    // On a button, Enter is that button's.
    if (event.key !== 'Enter' || event.target instanceof HTMLButtonElement) return;

    event.preventDefault();
    onMove(count);
  }

  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }

  /** Dragging the slider out of the window and letting go isn't a close. */
  let pressStartedOnBackdrop = false;

  const STEP_CLASSES =
    'grid size-7 flex-none place-items-center rounded border border-line-strong enabled:hover:border-focus disabled:opacity-40';
  const BUTTON_CLASSES = 'min-h-8 min-w-16 rounded-md border px-3 text-xs';
</script>

<svelte:window onresize={measure} />

<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Cancel: Escape and the button are the keyboard's way. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed m-0 max-h-none max-w-none items-center justify-center border-0 bg-black/60 p-2 text-xs text-ink open:flex"
  style:top="{bounds.top}px"
  style:left="{bounds.left}px"
  style:width="{bounds.width}px"
  style:height="{bounds.height}px"
  onpointerdown={(event) => {
    pressStartedOnBackdrop = isOnBackdrop(event);
  }}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) onClose();
  }}
  oncontextmenu={(event) => event.preventDefault()}
>
  <div
    role="dialog"
    aria-label="Move {item.stats.name}"
    tabindex="-1"
    class="flex max-h-full w-80 max-w-full flex-col gap-3 overflow-auto rounded-lg border border-line-strong bg-surface p-3 outline-none"
    onkeydown={pressKey}
  >
    <h4 class="text-sm font-semibold wrap-break-word first-letter:uppercase">{item.stats.name}</h4>
    <div class="flex items-center gap-3">
      <span
        class="relative grid size-12 flex-none place-items-center rounded-sm border border-line bg-surface-sunken"
      >
        <GameIcon src={itemIconUrl(item.itemId)} fallback={Package} size={32} />
        <span class="absolute right-0.5 bottom-0 font-mono text-[10px] leading-3 [text-shadow:0_0_2px_black]">
          {count}
        </span>
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <p>Set the number of items you want to move</p>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class={STEP_CLASSES}
            aria-label="One fewer"
            disabled={count <= 1}
            onclick={() => choose(count - 1)}
          >
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <input
            bind:this={slider}
            type="range"
            class="min-w-0 flex-1 accent-focus"
            min="1"
            max={item.count}
            value={count}
            oninput={(event) => choose(event.currentTarget.valueAsNumber)}
            aria-label="How many to move"
          />
          <button
            type="button"
            class={STEP_CLASSES}
            aria-label="One more"
            disabled={count >= item.count}
            onclick={() => choose(count + 1)}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
        <p class="text-ink-muted tabular-nums">
          {count.toLocaleString('en-US')} of {item.count.toLocaleString('en-US')}
        </p>
      </div>
    </div>
    <div class="flex justify-end gap-2 border-t border-line pt-3">
      <button
        type="button"
        class="{BUTTON_CLASSES} border-gold/70 text-gold hover:border-focus"
        onclick={() => onMove(count)}
      >
        Ok
      </button>
      <button
        type="button"
        class="{BUTTON_CLASSES} border-line-strong bg-surface-raised hover:border-focus"
        onclick={onClose}
      >
        Cancel
      </button>
    </div>
  </div>
</div>
