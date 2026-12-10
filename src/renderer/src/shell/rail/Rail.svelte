<script lang="ts">
  import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
  import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
  import { getViewsIn } from '@renderer/definitions/views';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import PartyPanel from './PartyPanel.svelte';
  import RailGroup from './RailGroup.svelte';

  const insightViews = getViewsIn('insight');
  const gameViews = getViewsIn('game');
  const expanded = $derived(workspace.isRailExpanded);
</script>

<nav
  class="flex min-w-0 flex-col gap-1 overflow-x-hidden overflow-y-auto border-r border-line bg-surface-raised px-1.5 py-2 [grid-area:rail]"
  aria-label="Views of the focused pane"
>
  <RailGroup title="Insight" views={insightViews} {expanded} />
  <RailGroup title="Game" views={gameViews} {expanded} />

  <div class="flex-1"></div>

  <PartyPanel {expanded} />

  <button
    type="button"
    class="grid place-items-center rounded border border-line bg-surface p-1"
    title={expanded ? 'Shrink the rail to icons' : 'Show the rail with labels'}
    onclick={() => workspace.toggleRailCollapsed()}
  >
    {#if expanded}
      <ChevronsLeft size={16} aria-hidden="true" />
    {:else}
      <ChevronsRight size={16} aria-hidden="true" />
    {/if}
  </button>
</nav>
