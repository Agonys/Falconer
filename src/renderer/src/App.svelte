<script lang="ts">
  import { arrangement } from './shell/arrangement.svelte';
  import PaneGrid from './shell/PaneGrid.svelte';
  import Rail from './shell/Rail.svelte';
  import SettingsWindow from './shell/settings/SettingsWindow.svelte';
  import TileRow from './shell/TileRow.svelte';
  import { workspace } from './shell/workspace.svelte';

  const TILE_HOTKEYS = ['1', '2', '3', '4'];
  const ARRANGE_KEY = 'Alt';

  function followAltKey(event: MouseEvent): void {
    arrangement.isAltHeld = event.altKey;
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === ARRANGE_KEY) {
      event.preventDefault();
      arrangement.isAltHeld = true;

      return;
    }

    if (!event.ctrlKey) return;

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

<div class="shell" class:rail-expanded={workspace.isRailExpanded}>
  <TileRow />
  <Rail />
  <PaneGrid />
</div>

<SettingsWindow />

<style>
  .shell {
    display: grid;
    grid-template-areas:
      'brand tiles'
      'rail panes';
    grid-template-columns: var(--rail-collapsed-width) minmax(0, 1fr);
    grid-template-rows: var(--tile-row-height) minmax(0, 1fr);
    height: 100vh;
    transition: grid-template-columns 150ms ease;
  }

  .shell.rail-expanded {
    grid-template-columns: var(--rail-width) minmax(0, 1fr);
  }
</style>
