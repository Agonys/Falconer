<script lang="ts">
  import { type HuntView, huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { keyBindings } from '@renderer/stores/keyBindings.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { formatKeyChord } from '@shared/keyboard/formatKeyChord';
  import { matchesChord } from '@shared/keyboard/matchesChord';
  import { toKeyPress } from '@shared/keyboard/toKeyPress';
  import HuntSwitch from './HuntSwitch.svelte';
  import HuntFilterMenu from './list/HuntFilterMenu.svelte';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  const view = $derived(huntAnalyses.get(characterId).view);
  const mode = $derived(huntAnalyses.get(characterId).mode);
  let bar = $state<HTMLDivElement>();
  let searchField = $state<HTMLInputElement>();

  // Each view comes back where it was left.
  function chooseView(chosen: HuntView): void {
    const top = bar?.closest('[data-screen-scroll]')?.scrollTop ?? 0;
    if (view === 'list') huntPages.keepListScroll(characterId, top);
    else huntAnalyses.keepScroll(characterId, top);

    huntAnalyses.change(characterId, { view: chosen });
  }

  // Only the focused pane’s Hunt screen: in a game page the key stays the page’s.
  function focusSearch(event: KeyboardEvent): void {
    if (workspace.selectedSlotId !== slotId || settingsStore.isOpen) return;
    const isSearch = matchesChord(keyBindings.current['hunt-search'], toKeyPress(event));
    if (!isSearch || !searchField) return;

    event.preventDefault();
    searchField.focus();
    searchField.select();
  }

  // With text in it, Escape clears it (the field’s own doing); empty, it leaves the field.
  function leaveByEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !huntSearches.get(characterId)) searchField?.blur();
  }
</script>

<svelte:window onkeydown={focusSearch} />

<!-- Stays at the top of the pane while the rest scrolls: its offsets undo the pane's padding. -->
<div
  class="sticky -top-4 z-10 -my-2 flex flex-wrap items-center gap-2 bg-surface py-2 @max-[520px]:-top-2.5"
  bind:this={bar}
>
  <HuntSwitch
    label="Hunt view"
    options={[
      { value: 'list', text: 'List' },
      { value: 'analysis', text: 'Analysis' },
    ]}
    chosen={view}
    onChoose={chooseView}
  />
  {#if view === 'analysis'}
    <HuntSwitch
      label="Records"
      options={[
        { value: 'solo', text: 'Solo' },
        { value: 'party', text: 'Party' },
      ]}
      chosen={mode}
      onChoose={(chosen) => huntAnalyses.change(characterId, { mode: chosen })}
    />
  {/if}
  <div class="flex min-w-52 flex-1 gap-2">
    <div class="relative min-w-0 flex-1">
      <input
        type="search"
        class="h-10 w-full rounded-lg border border-line bg-surface-raised px-3 pr-16 text-sm"
        bind:this={searchField}
        onkeydown={leaveByEscape}
        placeholder="Search hunts or monsters"
        aria-label="Search hunts or monsters"
        spellcheck="false"
        bind:value={
          () => huntSearches.get(characterId), (query) => huntSearches.set(characterId, query)
        }
      />
      <kbd
        class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-line-strong px-1 text-[11px] text-ink-muted"
      >
        {formatKeyChord(keyBindings.current['hunt-search'])}
      </kbd>
    </div>
    {#if view === 'list'}
      <HuntFilterMenu {characterId} />
    {/if}
  </div>
</div>
