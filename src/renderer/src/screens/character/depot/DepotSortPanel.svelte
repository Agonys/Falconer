<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronUp from '@lucide/svelte/icons/chevron-up';
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import Package from '@lucide/svelte/icons/package';
  import X from '@lucide/svelte/icons/x';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { formatCountdown } from '@renderer/screens/character/formatCountdown';
  import { DEPOT_SORT_CATEGORIES } from '@shared/views/depotSortCategories';
  import { onMount, untrack } from 'svelte';
  import { flip } from 'svelte/animate';
  import { findDropIndex, listSortOrder, moveCategory } from './listSortOrder';

  interface Props {
    savedOrder: string[];
    /** When the next sort may go (ms since 1970); null: now. */
    readyAt: number | null;
    onApply: (categories: string[]) => void;
    onClose: () => void;
  }

  let { savedOrder, readyAt, onApply, onClose }: Props = $props();

  /** How near an end of the list a dragged row scrolls it, and how far per movement. */
  const SCROLL_EDGE_PX = 28;
  const SCROLL_STEP_PX = 8;
  const SLIDE_MS = 160;

  // The player's order from here on: what the game says meanwhile doesn't undo it.
  let order = $state.raw(untrack(() => listSortOrder(savedOrder)));
  /** The category held by the pointer; null: none. */
  let dragged = $state<string | null>(null);
  let now = $state(Date.now());
  const cooldown = $derived(formatCountdown(readyAt, now));

  onMount(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 500);

    return () => clearInterval(timer);
  });

  function describe(key: string): (typeof DEPOT_SORT_CATEGORIES)[number] | undefined {
    return DEPOT_SORT_CATEGORIES.find((category) => category.key === key);
  }

  function take(event: PointerEvent & { currentTarget: HTMLOListElement }): void {
    const target = event.target as Element;
    // The arrows are pressed, not dragged.
    if (event.button !== 0 || target.closest('button')) return;

    const key = target.closest<HTMLElement>('[data-category]')?.dataset.category;
    if (!key) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragged = key;
  }

  function drag(event: PointerEvent & { currentTarget: HTMLOListElement }): void {
    if (dragged === null) return;

    const list = event.currentTarget;
    const { top, bottom } = list.getBoundingClientRect();
    if (event.clientY < top + SCROLL_EDGE_PX) list.scrollTop -= SCROLL_STEP_PX;
    else if (event.clientY > bottom - SCROLL_EDGE_PX) list.scrollTop += SCROLL_STEP_PX;

    // By where the rows sit in the list, not by where their sliding shows them.
    const middles = [...list.querySelectorAll<HTMLElement>('[data-category]')]
      .filter((row) => row.dataset.category !== dragged)
      .map((row) => row.offsetTop + row.offsetHeight / 2);
    const index = findDropIndex(middles, event.clientY - top + list.scrollTop);
    if (order[index] !== dragged) order = moveCategory(order, dragged, index);
  }

  function letGo(): void {
    dragged = null;
  }

  const SQUARE_CLASSES =
    'grid flex-none place-items-center rounded border border-line-strong enabled:hover:border-focus disabled:opacity-40';
</script>

<section class="flex min-h-0 flex-col gap-2" aria-label="Sort depot">
  <div class="flex items-center justify-between gap-2">
    <h6 class="font-semibold">Sort depot</h6>
    <button type="button" class="{SQUARE_CLASSES} size-7" aria-label="Close sort" onclick={onClose}>
      <X size={14} aria-hidden="true" />
    </button>
  </div>
  <p class="text-[11px] text-ink-muted">
    Drag the categories into the order you want them. Each category is sorted alphabetically, and
    items in no category go last.
  </p>
  <ol
    class="relative flex min-h-24 touch-none flex-col gap-1 overflow-auto select-none"
    onpointerdown={take}
    onpointermove={drag}
    onpointerup={letGo}
    onpointercancel={letGo}
    onlostpointercapture={letGo}
  >
    {#each order as key, index (key)}
      {@const category = describe(key)}
      <li
        animate:flip={{ duration: SLIDE_MS }}
        data-category={key}
        class={[
          'flex flex-none items-center gap-2 rounded-md border bg-surface-raised px-2 py-1',
          dragged === key ? 'cursor-grabbing border-focus' : 'cursor-grab border-line',
        ]}
      >
        <GripVertical size={14} class="flex-none text-ink-muted" aria-hidden="true" />
        <span class="w-4 flex-none text-center font-mono text-ink-muted">{index + 1}</span>
        {#if category}
          <GameIcon src={itemIconUrl(category.iconItemId)} fallback={Package} size={24} />
        {/if}
        <span class="min-w-0 flex-1 truncate">{category?.title ?? key}</span>
        <button
          type="button"
          class="{SQUARE_CLASSES} size-6"
          aria-label="Move {category?.title ?? key} up"
          disabled={index === 0}
          onclick={() => (order = moveCategory(order, key, index - 1))}
        >
          <ChevronUp size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="{SQUARE_CLASSES} size-6"
          aria-label="Move {category?.title ?? key} down"
          disabled={index === order.length - 1}
          onclick={() => (order = moveCategory(order, key, index + 1))}
        >
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </li>
    {/each}
  </ol>
  <div class="flex items-center justify-end">
    <button
      type="button"
      class="min-h-8 rounded-md border border-gold/70 px-3 text-gold enabled:hover:border-focus disabled:opacity-40"
      disabled={cooldown !== null}
      onclick={() => onApply([...order])}
    >
      {cooldown ? `Apply · ready in ${cooldown}` : 'Apply'}
    </button>
  </div>
</section>
