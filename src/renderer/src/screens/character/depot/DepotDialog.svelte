<script lang="ts">
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
  import X from '@lucide/svelte/icons/x';
  import ItemBoard, { type ItemCells } from '@renderer/screens/character/ItemBoard.svelte';
  import ItemCell from '@renderer/screens/character/ItemCell.svelte';
  import type { ItemContainers } from '@renderer/screens/character/ItemContainers';
  import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemPlace } from '@shared/views/ItemClick';
  import { onMount } from 'svelte';
  import DepotSortPanel from './DepotSortPanel.svelte';
  import { depotClicks } from './depotClicks';

  interface Props {
    slotId: string;
    sheet: CharacterSheet;
  }

  let { slotId, sheet }: Props = $props();

  const slots = $derived(sheet.depot?.slots ?? null);
  const containers = $derived<ItemContainers | null>(
    sheet.inventory && { ...sheet.inventory, depot: slots ?? undefined },
  );

  let search = $state('');
  const term = $derived(search.trim().toLocaleLowerCase());
  let isSorting = $state(false);
  let dialog: HTMLDivElement | undefined = $state();

  onMount(() => dialog?.focus());

  /** While searching, only the items found show, as in the game. */
  function isShown(item: SheetItem | null): boolean {
    return term === '' || (item?.stats.name.toLocaleLowerCase().includes(term) ?? false);
  }

  function close(): void {
    depotClicks.close(slotId);
  }

  function apply(categories: string[]): void {
    depotClicks.sort(slotId, categories);
    isSorting = false;
  }

  /** Escape in a window over this one (an item's menu, "how many") is that window's. */
  function closeByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || (event.target as Element).closest('[popover]')) return;

    if (isSorting) isSorting = false;
    else close();
  }

  /** Set by a press on the backdrop, cleared when it is released inside the window (a drag). */
  let pressStartedOnBackdrop = false;

  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }
</script>

{#snippet grid(
  cells: ItemCells,
  container: 'depot' | 'satchel' | 'backpack',
  items: (SheetItem | null)[],
)}
  <div class="grid grid-cols-[repeat(auto-fill,2.5rem)] content-start gap-1">
    <!-- A slot is its place: the cells are keyed by it. -->
    {#each items as item, index (index)}
      {@const place: ItemPlace = { container, index }}
      {#if isShown(item)}
        <div {...cells.markCell(place)}>
          <ItemCell
            {item}
            onMenu={(clicked, point) => cells.openMenu(place, clicked, point)}
          />
        </div>
      {/if}
    {/each}
  </div>
{/snippet}

<!-- Over the pane alone: the other panes may hold game views, which a window would sit under. -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Close: Escape and the × are the keyboard's way. -->
<div
  role="presentation"
  class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  onpointerdown={(event) => {
    pressStartedOnBackdrop = isOnBackdrop(event);
  }}
  onpointerup={(event) => {
    pressStartedOnBackdrop &&= isOnBackdrop(event);
  }}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) close();
  }}
>
  <div
    bind:this={dialog}
    class="@container flex h-[max(75vh,300px)] max-h-full w-[52rem] max-w-full flex-col gap-2 rounded-lg border border-line-strong bg-surface p-3 text-xs outline-none"
    role="dialog"
    aria-label="Depot"
    tabindex="-1"
    onkeydown={closeByKey}
  >
    <div class="flex items-center justify-between gap-2">
      <h4 class="text-sm font-semibold">Depot</h4>
      <button
        type="button"
        class="grid size-7 place-items-center rounded border border-line-strong hover:border-focus"
        aria-label="Close"
        onclick={close}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>

    {#if containers && slots}
      <ItemBoard
        {slotId}
        dispatch={sheet.dispatch}
        {containers}
        class="flex min-h-0 flex-1 gap-3 @max-[34rem]:flex-col @max-[34rem]:overflow-auto"
      >
        {#snippet children(cells)}
          <section
            class="flex min-h-0 min-w-0 flex-1 flex-col gap-2 @max-[34rem]:flex-none"
            aria-label="Storage"
          >
            <h5 class="self-start border-b-2 border-focus pb-0.5 font-semibold">Storage</h5>
            <div class="flex gap-1">
              <input
                type="search"
                class="min-h-8 min-w-0 flex-1 rounded-md border border-line bg-surface-sunken px-2"
                placeholder="Search…"
                aria-label="Search"
                bind:value={search}
              />
              <button
                type="button"
                class="flex min-h-8 items-center gap-1 rounded-md border border-line-strong px-2.5 hover:border-focus"
                aria-pressed={isSorting}
                onclick={() => (isSorting = !isSorting)}
              >
                <ArrowUpDown size={14} aria-hidden="true" />Sort
              </button>
            </div>
            {#if isSorting && sheet.depot}
              <DepotSortPanel
                savedOrder={sheet.depot.sortCategories}
                readyAt={sheet.depot.sortReadyAt}
                onApply={apply}
                onClose={() => (isSorting = false)}
              />
            {:else}
              <!-- Room for the outline of the cell dropped on. -->
              <div class="min-h-0 overflow-auto p-0.5">{@render grid(cells, 'depot', slots)}</div>
            {/if}
          </section>
          <div
            class="flex min-h-0 w-[14rem] flex-none flex-col gap-2 overflow-auto p-0.5 @max-[34rem]:w-full @max-[34rem]:overflow-visible"
          >
            <fieldset class="flex min-w-0 flex-col gap-1" aria-label="Satchel">
              <h5 class="font-semibold">Satchel</h5>
              {@render grid(cells, 'satchel', containers.satchel)}
            </fieldset>
            <fieldset class="flex min-w-0 flex-col gap-1 border-t border-line pt-2" aria-label="Backpack">
              <h5 class="font-semibold">Backpack</h5>
              {@render grid(cells, 'backpack', containers.backpack)}
            </fieldset>
          </div>
        {/snippet}
      </ItemBoard>
    {:else}
      <p class="text-ink-muted">The game hasn't sent the depot yet.</p>
    {/if}
  </div>
</div>
