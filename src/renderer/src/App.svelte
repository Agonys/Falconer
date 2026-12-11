<script lang="ts">
  import PaneGrid from '@renderer/shell/panes/PaneGrid.svelte';
  import Rail from '@renderer/shell/rail/Rail.svelte';
  import TileRow from '@renderer/shell/topBar/TileRow.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import { gameViewAreas, syncKeyboard } from '@renderer/stores/gameViewAreas.svelte';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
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

  // Native game views follow their panes.
  $effect(() => gameViewAreas.sync());
  $effect(() => syncKeyboard());
  // Settings and the Alt covers are drawn by the overlay view, above the game views.
  $effect(() => overlayLayer.sync());
  $effect(() => {
    const stopSettings = window.falconer.subscribe('shell:settings-closed', () =>
      settingsStore.close(),
    );
    const stopSwaps = window.falconer.subscribe('shell:panes-swapped', (swap) =>
      workspace.swapSlots(swap.firstSlotId, swap.secondSlotId),
    );

    return () => {
      stopSettings();
      stopSwaps();
    };
  });

  // A game page with the keyboard: a click in it focuses its pane, and F1–F4 and Alt still work.
  $effect(() => {
    const stopFocus = window.falconer.subscribe('game-views:focused', ({ slotId }) =>
      workspace.focusSlot(slotId),
    );
    const stopCharacters = window.falconer.subscribe('game-views:character', ({ slotId, character }) =>
      workspace.showInGameCharacter(slotId, character),
    );
    const stopKeys = window.falconer.subscribe('game-views:key', ({ key, isDown }) => {
      if (key === ARRANGE_KEY) {
        arrangement.isAltHeld = isDown;
        log.info(`Alt ${isDown ? 'held' : 'let go'} in a game page`);
      } else if (isDown) {
        pressTileKey(key);
      }
    });

    return () => {
      stopFocus();
      stopCharacters();
      stopKeys();
    };
  });

  /** The Nth tile, the same as clicking it; false for any other key. */
  function pressTileKey(key: string): boolean {
    const tileIndex = TILE_HOTKEYS.indexOf(key);
    if (tileIndex < 0 || settingsStore.isOpen) return false;

    workspace.focusTile(tileIndex);

    return true;
  }

  function followAltKey(event: MouseEvent): void {
    // Hiding the game views puts this page under a still mouse, and Chromium sends it a move
    // that says Alt is up: the page never saw the key go down, a game page did. A real move
    // carries the true state.
    const isStill = event.movementX === 0 && event.movementY === 0;
    if (event.type === 'pointermove' && isStill) return;

    if (arrangement.isAltHeld !== event.altKey) {
      log.info(`Alt ${event.altKey ? 'held' : 'let go'}, read from a ${event.type}`);
    }
    arrangement.isAltHeld = event.altKey;
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === ARRANGE_KEY) {
      event.preventDefault();
      arrangement.isAltHeld = true;
      return;
    }

    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;

    if (pressTileKey(event.key)) event.preventDefault();
  }
</script>

<!--
  During a drag the window gets no key events, so a key-up alone would lose track of Alt after a
  drop. Every mouse and drag event carries the key's state, so those keep it right as long as
  Alt is held. This page losing the keyboard doesn't count as letting go: a game view or the
  overlay may have taken it, and they report Alt too. Main reports the whole window losing focus.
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

