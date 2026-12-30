<script lang="ts">
  import { shownFrameRate } from '@features/frameRate/renderer';
  import { focusSearchField } from '@renderer/navigation/focusSearchField';
  import { navigateScreens } from '@renderer/navigation/navigateScreens';
  import { readButtonStep } from '@renderer/navigation/readNavigationStep';
  import { recordScreenLocations } from '@renderer/navigation/recordScreenLocations';
  import InsightPage from '@renderer/screens/insight/InsightPage.svelte';
  import PaneGrid from '@renderer/shell/panes/PaneGrid.svelte';
  import Rail from '@renderer/shell/rail/Rail.svelte';
  import TileRow from '@renderer/shell/topBar/TileRow.svelte';
  import { arrangement } from '@renderer/stores/arrangement.svelte';
  import { bestiarySort } from '@renderer/stores/bestiarySort.svelte';
  import { changelogStore } from '@renderer/stores/changelog.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { gameViewAreas, syncKeyboard } from '@renderer/stores/gameViewAreas.svelte';
  import { inAppNotices } from '@renderer/stores/inAppNotices.svelte';
  import { keyBindings } from '@renderer/stores/keyBindings.svelte';
  import { lootColors } from '@renderer/stores/lootColors.svelte';
  import { lootSetups } from '@renderer/stores/lootSetups.svelte';
  import { mapOverlays } from '@renderer/stores/mapOverlays.svelte';
  import { mapZooms } from '@renderer/stores/mapZooms.svelte';
  import { marketNotices } from '@renderer/stores/marketNotices.svelte';
  import { marketRequests } from '@renderer/stores/marketRequests.svelte';
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { routeSort } from '@renderer/stores/routeSort.svelte';
  import { searchTarget } from '@renderer/stores/searchTarget.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { twitchPlayers } from '@renderer/stores/twitchPlayers.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import { playSound } from '@renderer/utils/playSound';
  import { matchesChord } from '@shared/keyboard/matchesChord';
  import { toKeyPress } from '@shared/keyboard/toKeyPress';
  import { readShellShortcut, type ShellShortcut } from '@shared/views/readShellShortcut';

  const ARRANGE_KEY = 'Alt';

  // Remembered between starts (workspace.json in the data folder), whenever either changes.
  $effect(() => {
    const preferences = workspace.preferences;
    window.falconer
      .invoke('workspace:save', preferences)
      .catch((error: unknown) => Logger.error('workspace could not be saved', preferences, error));
  });

  // Minimal mode's own sockets, per slot.
  $effect(() => ownConnections.follow());
  $effect(() => ownViews.follow());
  // The Market's reads on their way: forgotten once answered or out of the game.
  $effect(() => marketRequests.follow());
  // The server's answer to a confirmed buy or sale: a card at the top of the pane.
  $effect(() => marketNotices.follow());
  $effect(() => lootSetups.follow());
  $effect(() => lootColors.follow());
  $effect(() => keyBindings.follow());
  // Which search field Ctrl+F goes to: it shows the key.
  $effect(() => searchTarget.follow());
  $effect(() => shownFrameRate.follow());
  $effect(() => mapOverlays.load());
  $effect(() => mapZooms.load());
  $effect(() => routeSort.load());
  $effect(() => bestiarySort.load());
  $effect(() => cyclopedia.follow());
  // Minimal mode's Twitch players, off screen: whether each plays.
  $effect(() => twitchPlayers.follow());

  // The in-app notifications: gone after a while, and drawn by the game pages that cover panes.
  $effect(() => inAppNotices.follow());
  $effect(() => inAppNotices.countDown());
  $effect(() => inAppNotices.sendToGamePages());

  // What Back and Forward step through.
  $effect(() => recordScreenLocations());

  // Native game views follow their panes.
  $effect(() => gameViewAreas.sync());
  $effect(() => syncKeyboard());
  $effect(() => changelogStore.follow());
  // Settings and the Alt covers are drawn by the overlay view, above the game views.
  $effect(() => overlayLayer.sync());
  $effect(() => {
    const stopSettings = window.falconer.subscribe('shell:settings-closed', () =>
      settingsStore.close(),
    );
    const stopModal = window.falconer.subscribe('shell:modal-changed', (isModalShown) => {
      overlayLayer.isModalShown = isModalShown;
    });
    const stopSwaps = window.falconer.subscribe('shell:panes-swapped', (swap) =>
      workspace.swapSlots(swap.firstSlotId, swap.secondSlotId),
    );
    const stopSounds = window.falconer.subscribe('shell:play-sound', playSound);

    return () => {
      stopSettings();
      stopModal();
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

    // A window that loaded again (after a crash) hears of its slots anew.
    window.falconer
      .invoke('game-views:replay-slots', null)
      .catch((error: unknown) => Logger.error('the slots could not be asked for again', error));

    return () => {
      stopFocus();
      stopCharacters();
      stopAccounts();
      stopPortraits();
      stopKeys();
    };
  });

  /** Ctrl+R: the selected tile's game page loads again; nothing while an Insight page is open. */
  function reloadSelected(): void {
    const slotId = workspace.selectedSlotId;
    if (!slotId) return;

    window.falconer
      .invoke('game-views:reload', { slotId })
      .catch((error: unknown) => Logger.error('the game page could not reload', slotId, error));
  }

  /**
   * The shortcuts read by readShellShortcut (Settings → Keyboard);
   * not under Settings.
   */
  function runShortcut(shortcut: ShellShortcut): void {
    if (settingsStore.isOpen || changelogStore.isOpen) return;

    switch (shortcut.action) {
      case 'focus-tile':
        workspace.focusTile(shortcut.tileIndex);
        return;
      case 'full-size':
        workspace.showFullSize(shortcut.tileIndex);
        return;
      case 'cycle-character':
        // As a click on the tile does: a text field left behind doesn't keep the typing.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        workspace.cycleCharacter(shortcut.step);
        return;
      case 'back-to-layout':
        workspace.backToLayout();
        return;
      case 'reload':
        reloadSelected();
        return;
    }
  }

  /** The mouse's side buttons: Back and Forward in the focused pane's minimal screens. */
  function handleMouseup(event: MouseEvent): void {
    const step = readButtonStep(event);
    if (step === null) return;

    event.preventDefault();
    if (!settingsStore.isOpen && !changelogStore.isOpen) navigateScreens(step);
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === ARRANGE_KEY) {
      event.preventDefault();
      arrangement.isAltHeld = true;
      return;
    }

    // An Insight page has the window's keyboard (the game pages are hidden): Escape goes back.
    if (event.key === 'Escape' && workspace.insightViewId) {
      workspace.closeInsight();
      return;
    }


    // The window alone reads it: a game page keeps its own Ctrl+F.
    if (matchesChord(keyBindings.current['hunt-search'], toKeyPress(event))) {
      if (!settingsStore.isOpen && !changelogStore.isOpen && focusSearchField(document))
        event.preventDefault();
      return;
    }

    const shortcut = readShellShortcut(toKeyPress(event), keyBindings.current);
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
  onmouseup={handleMouseup}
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
  {#if workspace.insightViewId}
    <InsightPage viewId={workspace.insightViewId} />
  {:else}
    <PaneGrid />
  {/if}
</div>

