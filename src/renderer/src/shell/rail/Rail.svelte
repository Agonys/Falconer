<script lang="ts">
  import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
  import ChevronsRight from '@lucide/svelte/icons/chevrons-right';
  import {
    GAME_VIEWS,
    getGameView,
    INSIGHT_VIEWS,
    isViewAvailable,
  } from '@renderer/definitions/views';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { marketPages } from '@renderer/stores/marketPages.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { ViewDefinition } from '@renderer/types/view';
  import PartyPanel from './PartyPanel.svelte';
  import RailGroup from './RailGroup.svelte';

  const expanded = $derived(workspace.isRailExpanded);
  const focused = $derived(workspace.focusedCharacter);

  /** The Game group follows the focused pane's character and mode. */
  function gameViewUnavailableReason(view: ViewDefinition): string | null {
    if (!focused) return `${view.label}: sign in first`;
    if (isViewAvailable(getGameView(view.id), focused.mode)) return null;

    return focused.mode === 'regular'
      ? `${view.label}: switch ${focused.name} to minimal mode to use it here`
      : `${view.label}: only for characters on the game page`;
  }

  // The Bestiary's click also asks the game for its monsters, only while the app has none;
  // Adventures' for the daily bosses, when it brings up its Bosses sub-tab; the Market's for the
  // tab it shows.
  function openGameView(view: ViewDefinition): void {
    if (!focused) return;

    const isShown = workspace.insightViewId === null && focused.viewId === view.id;
    workspace.openView(focused.id, view.id);
    if (view.id === 'bestiary') bestiaryPages.loadMonsters(workspace.focusedSlotId);
    if (view.id === 'hunt' && !isShown && adventurePages.tab(focused.id) === 'bosses')
      adventurePages.loadBosses(workspace.focusedSlotId);
    if (view.id === 'market' && !isShown && workspace.focusedSlotId)
      marketPages.load(focused.id, workspace.focusedSlotId);
  }
</script>

<nav
  class="flex min-w-0 flex-col gap-1 overflow-x-hidden overflow-y-auto border-r border-line bg-surface-raised px-1.5 py-2 [grid-area:rail]"
  aria-label="Views"
>
  <RailGroup
    title="Insight"
    views={INSIGHT_VIEWS}
    {expanded}
    isActive={(view) => workspace.insightViewId === view.id}
    unavailableReason={() => null}
    onOpen={(view) => workspace.openInsight(view.id)}
  />
  <RailGroup
    title="Game"
    views={GAME_VIEWS}
    {expanded}
    isActive={(view) => workspace.insightViewId === null && focused?.viewId === view.id}
    unavailableReason={gameViewUnavailableReason}
    onOpen={openGameView}
  />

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
