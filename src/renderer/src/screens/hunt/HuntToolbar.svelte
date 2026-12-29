<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import AdventureSubTabs from '@renderer/screens/adventures/AdventureSubTabs.svelte';
  import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import { readHuntMode } from './analysis/readHuntMode';
  import HuntSwitch from './HuntSwitch.svelte';
  import HuntFilterMenu from './list/HuntFilterMenu.svelte';
  import RouteSortMenu from './route/RouteSortMenu.svelte';

  interface Props {
    characterId: string;
  }

  let { characterId }: Props = $props();

  const view = $derived(huntAnalyses.get(characterId).view);
  const mode = $derived(readHuntMode(characterId));

  // With text in it, Escape clears it (the field’s own doing); empty, it leaves the field.
  function leaveByEscape(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
    if (event.key === 'Escape' && !huntSearches.get(characterId)) event.currentTarget.blur();
  }
</script>

<!-- Stays at the top of the pane while the rest scrolls: its offsets undo the pane's padding. -->
<div
  class="sticky -top-4 z-10 -my-2 flex flex-wrap items-center gap-2 bg-surface py-2 @max-[520px]:-top-2.5"
>
  <AdventureSubTabs {characterId} />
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
    <SearchField
      class="min-w-0 flex-1"
      inputClass="h-10 rounded-lg border border-line bg-surface-raised px-3 text-sm"
      onkeydown={leaveByEscape}
      placeholder="Search hunts or monsters"
      aria-label="Search hunts or monsters"
      spellcheck="false"
      bind:value={
        () => huntSearches.get(characterId), (query) => huntSearches.set(characterId, query)
      }
    />
    {#if view === 'list'}
      <HuntFilterMenu {characterId} />
    {:else if view === 'route'}
      <RouteSortMenu />
    {/if}
  </div>
</div>
