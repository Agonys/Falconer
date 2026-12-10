<script lang="ts">
  import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
  import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
  import PartyPanel from './PartyPanel.svelte';
  import RailGroup from './RailGroup.svelte';
  import { getViewsIn } from './views';
  import { workspace } from './workspace.svelte';

  const insightViews = getViewsIn('insight');
  const gameViews = getViewsIn('game');
  const expanded = $derived(workspace.isRailExpanded);
</script>

<nav class="rail" aria-label="Views of the focused pane">
  <RailGroup title="Insight" views={insightViews} {expanded} />
  <RailGroup title="Game" views={gameViews} {expanded} />

  <div class="spacer"></div>

  <PartyPanel {expanded} />

  <button
    type="button"
    class="collapse"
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

<style>
  .rail {
    grid-area: rail;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    padding: 8px 6px;
    overflow: hidden auto;
    border-right: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .spacer {
    flex: 1;
  }

  .collapse {
    display: grid;
    place-items: center;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
  }
</style>
