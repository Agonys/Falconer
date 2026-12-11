<script lang="ts">
  import PaneGrid from '@renderer/shell/panes/PaneGrid.svelte';
  import Rail from '@renderer/shell/rail/Rail.svelte';
  import SettingsWindow from '@renderer/shell/settings/SettingsWindow.svelte';
  import TileRow from '@renderer/shell/topBar/TileRow.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { log } from '@renderer/utils/log';

  /** F1–F4: the Nth tile, the same as clicking it. */
  const TILE_HOTKEYS = ['F1', 'F2', 'F3', 'F4'];
  const ARRANGE_KEY = 'Alt';

  // Remembered between starts (workspace.json in the data folder), whenever either changes.
  $effect(() => {
    const preferences = workspace.preferences;
    window.falconer
      .invoke('workspace:save', preferences)
      .catch((error: unknown) => log.error('workspace could not be saved', preferences, error));
  });

  function followAltKey(event: MouseEvent): void {
    arrangement.isAltHeld = event.altKey;
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === ARRANGE_KEY) {
      event.preventDefault();
      arrangement.isAltHeld = true;
      return;
    }

    if (settingsStore.isOpen) return;
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;

    const tileIndex = TILE_HOTKEYS.indexOf(event.key);
    if (tileIndex < 0) return;

    event.preventDefault();
    workspace.focusTile(tileIndex);
  }
</script>

<!--
  During a drag the window gets no key events, so a key-up alone would lose track of Alt after a
  drop. Every mouse and drag event carries the key's state, so those keep it right as long as
  Alt is held. Losing focus counts as letting go: the key-up then goes elsewhere.
-->
<svelte:window
  onkeydown={handleKeydown}
  onkeyup={(event) => {
    if (event.key === ARRANGE_KEY) arrangement.isAltHeld = false;
  }}
  onpointermove={followAltKey}
  onpointerdown={followAltKey}
  ondragover={followAltKey}
  ondrop={followAltKey}
  onblur={() => {
    arrangement.isAltHeld = false;
  }}
/>

<div
  class={[
    "grid h-screen grid-rows-[var(--spacing-tile-row)_minmax(0,1fr)] [grid-template-areas:'brand_tiles'_'rail_panes']",
    'transition-[grid-template-columns] duration-150',
    workspace.isRailExpanded
      ? 'grid-cols-[var(--spacing-rail)_minmax(0,1fr)]'
      : 'grid-cols-[var(--spacing-rail-collapsed)_minmax(0,1fr)]',
  ]}
>
  <TileRow />
  <Rail />
  <PaneGrid />
</div>

<SettingsWindow />
