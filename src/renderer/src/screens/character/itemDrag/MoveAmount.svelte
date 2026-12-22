<script lang="ts">
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import { type AmountChoice, countChosen, toChoice } from './countChosen';
  import PaneWindow from './PaneWindow.svelte';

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

  const STEP_CLASSES =
    'grid size-7 flex-none place-items-center rounded border border-line-strong enabled:hover:border-focus disabled:opacity-40';
  const BUTTON_CLASSES = 'min-h-8 min-w-16 rounded-md border px-3 text-xs';
</script>

<PaneWindow label="Move {item.stats.name}" {onClose} onKeydown={pressKey}>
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
          data-autofocus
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
</PaneWindow>
