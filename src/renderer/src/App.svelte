<script lang="ts">
  import PaneGrid from '@renderer/shell/panes/PaneGrid.svelte';
  import Rail from '@renderer/shell/rail/Rail.svelte';
  import TileRow from '@renderer/shell/topBar/TileRow.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import { gameViewAreas, syncKeyboard } from '@renderer/stores/gameViewAreas.svelte';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import { playSound } from '@renderer/utils/playSound';
  import { readShellShortcut, type ShellShortcut } from '@shared/views/readShellShortcut';

  const ARRANGE_KEY = 'Alt';

  // Remembered between starts (workspace.json in the data folder), whenever either changes.
  $effect(() => {
    const preferences = workspace.preferences;
    window.falconer
      .invoke('workspace:save', preferences)
      .catch((error: unknown) => Logger.error('workspace could not be saved', preferences, error));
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
    const stopSounds = window.falconer.subscribe('shell:play-sound', playSound);

    return () => {
      stopSettings();
      stopSwaps();
      stopSounds();
    };
  });

  // A game page with the keyboard: a click in it focuses its pane, and the shortcuts and Alt still work.
  $effect(() => {
    const stopFocus = window.falconer.subscribe('game-views:focused', ({ slotId }) =>
      workspace.focusSlot(slotId),
    );
    const stopCharacters = window.falconer.subscribe('game-views:character', ({ slotId, character }) =>
      workspace.showInGameCharacter(slotId, character),
    );
    const stopAccounts = window.falconer.subscribe('game-views:account', ({ slotId, account }) =>
      workspace.showAccount(slotId, account),
    );
    const stopPortraits = window.falconer.subscribe('game-views:portrait', ({ slotId, portrait }) =>
      workspace.showPortrait(slotId, portrait),
    );
    const stopKeys = window.falconer.subscribe('game-views:key', (pressed) => {
      if (pressed.key === 'shortcut') {
        runShortcut(pressed.shortcut);
        return;
      }

      if (arrangement.isAltHeld === pressed.isDown) return;

      arrangement.isAltHeld = pressed.isDown;
      Logger.debug(`Alt ${pressed.isDown ? 'held' : 'let go'} in a game page`);
    });

    return () => {
      stopFocus();
      stopCharacters();
      stopAccounts();
      stopPortraits();
      stopKeys();
    };
  });

  /** F1–F4 the Nth tile, Ctrl+1–4 the Nth tile full size, Ctrl+` or Ctrl+0 back; not under Settings. */
  function runShortcut(shortcut: ShellShortcut): void {
    if (settingsStore.isOpen) return;

    switch (shortcut.action) {
      case 'focus-tile':
        workspace.focusTile(shortcut.tileIndex);
        return;
      case 'full-size':
        workspace.showFullSize(shortcut.tileIndex);
        return;
      case 'back-to-layout':
        workspace.backToLayout();
        return;
    }
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === ARRANGE_KEY) {
      event.preventDefault();
      arrangement.isAltHeld = true;
      return;
    }

    const shortcut = readShellShortcut({
      key: event.key,
      code: event.code,
      control: event.ctrlKey,
      alt: event.altKey,
      shift: event.shiftKey,
      meta: event.metaKey,
    });
    if (!shortcut) return;

    event.preventDefault();
    if (!event.repeat) runShortcut(shortcut);
  }
</script>

<!--
  Alt is read from keys only, here and from the pages above (as in Multiview). A mouse event's
  Alt can't be trusted: reading it made the covers vanish mid-drag on Wayland (Hyprland), most
  likely because a page without the keyboard is told Alt is up while it's held. This page losing the keyboard doesn't
  count as letting go: a game view or the overlay took it, and they report Alt. Main reports the
  whole window losing focus.
-->
<svelte:window
  onkeydown={handleKeydown}
  onkeyup={(event) => {
    if (event.key === ARRANGE_KEY) arrangement.isAltHeld = false;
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

