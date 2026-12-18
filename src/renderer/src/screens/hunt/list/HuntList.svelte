<script lang="ts">
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { filterHunts } from './filterHunts';
  import HuntTile from './HuntTile.svelte';
  import { isSearchKey } from './isSearchKey';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const hunts = $derived(slotId ? huntLists.get(slotId) : null);
  const matches = $derived(filterHunts(hunts ?? [], huntSearches.get(character.id)));
  let searchField = $state<HTMLInputElement>();

  // Only the focused pane’s Hunt screen: in a game page Ctrl+F stays the page’s.
  function focusSearch(event: KeyboardEvent): void {
    if (workspace.selectedSlotId !== slotId || settingsStore.isOpen) return;
    if (!isSearchKey(event) || !searchField) return;

    event.preventDefault();
    searchField.focus();
    searchField.select();
  }

  // With text in it, Escape clears it (the field’s own doing); empty, it leaves the field.
  function leaveByEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !huntSearches.get(character.id)) searchField?.blur();
  }

  let scroller: Element | null = null;

  // Back from a hunt's details: the list is scrolled as it was left.
  function restoreScroll(node: HTMLElement): void {
    scroller = node.closest('[data-screen-scroll]');
    const top = huntPages.listScroll(character.id);
    // After the list is laid out.
    requestAnimationFrame(() => scroller?.scrollTo({ top }));
  }

  function openHunt(huntId: string): void {
    if (!slotId) return;

    huntPages.keepListScroll(character.id, scroller?.scrollTop ?? 0);
    huntPages.open(character.id, slotId, huntId);
  }

  // The server sends the list by itself after `authenticate`: nothing is asked of the game.
  $effect(() => {
    if (slotId && !huntLists.get(slotId)) huntLists.load(slotId);
  });
</script>

<svelte:window onkeydown={focusSearch} />

{#if hunts}
  <!-- Stays at the top of the pane while the tiles scroll: its offsets undo the pane's padding. -->
  <div class="sticky -top-4 z-10 -my-2 bg-surface py-2 @max-[520px]:-top-2.5">
    <div class="relative">
      <input
        type="search"
        class="w-full rounded-lg border border-line bg-surface-raised px-3 py-1.5 pr-16 text-sm"
        bind:this={searchField}
        onkeydown={leaveByEscape}
        placeholder="Search hunts or monsters"
        aria-label="Search hunts or monsters"
        spellcheck="false"
        bind:value={
          () => huntSearches.get(character.id), (query) => huntSearches.set(character.id, query)
        }
      />
      <kbd
        class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-line-strong px-1 text-[11px] text-ink-muted"
      >
        Ctrl+F
      </kbd>
    </div>
  </div>

  {#if matches.length > 0}
    <ul
      class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3"
      aria-label="Hunts"
      use:restoreScroll
    >
      {#each matches as hunt (hunt.id)}
        <HuntTile {hunt} onOpen={() => openHunt(hunt.id)} />
      {/each}
    </ul>
  {:else}
    <p class="text-ink-muted" role="status">No hunts match.</p>
  {/if}
{:else}
  <LoadingPanel {slotId} awaited="the hunt list" />
{/if}
