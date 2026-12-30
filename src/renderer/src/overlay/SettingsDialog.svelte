<script lang="ts">
  import Bell from '@lucide/svelte/icons/bell';
  import Bug from '@lucide/svelte/icons/bug';
  import Gamepad from '@lucide/svelte/icons/gamepad-2';
  import Gem from '@lucide/svelte/icons/gem';
  import Keyboard from '@lucide/svelte/icons/keyboard';
  import PanelTop from '@lucide/svelte/icons/panel-top';
  import SettingsIcon from '@lucide/svelte/icons/settings';
  import X from '@lucide/svelte/icons/x';
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import { Logger } from '@renderer/utils/Logger';
  import type {
    AppSettings,
    DevModeSettings,
    GameViewSettings,
    GeneralSettings,
  } from '@shared/settings/AppSettings';
  import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
  import type { LootColorSettings } from '@shared/settings/lootColors';
  import type { NotificationSettings } from '@shared/settings/notificationSettings';
  import { findPendingRestart, type RestartSettings } from '@shared/settings/restartSettings';
  import type { TopBarSettings } from '@shared/settings/topBarItems';
  import { onMount } from 'svelte';
  import ChangelogDialog from './ChangelogDialog.svelte';
  import DevModeSettingsPage from './settings/DevModeSettingsPage.svelte';
  import GameViewSettingsPage from './settings/GameViewSettingsPage.svelte';
  import GeneralSettingsPage from './settings/GeneralSettingsPage.svelte';
  import KeyboardSettingsPage from './settings/KeyboardSettingsPage.svelte';
  import LootSettingsPage from './settings/LootSettingsPage.svelte';
  import NotificationsSettingsPage from './settings/NotificationsSettingsPage.svelte';
  import TopBarSettingsPage from './settings/TopBarSettingsPage.svelte';

  /** The side menu. */
  const PAGES = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'game-views', label: 'Game views', icon: Gamepad },
    { id: 'top-bar', label: 'Top bar', icon: PanelTop },
    { id: 'loot', label: 'Loot', icon: Gem },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'keyboard', label: 'Keyboard', icon: Keyboard },
    // Last, apart from the rest: at the bottom of the side menu.
    { id: 'dev-mode', label: 'Dev mode', icon: Bug },
  ] as const;

  type PageId = (typeof PAGES)[number]['id'];

  let dialog: HTMLDialogElement | undefined = $state();
  let settings = $state<AppSettings | null>(null);
  /** What the app runs with of the settings read only at start. */
  let restartSettings = $state<RestartSettings | null>(null);
  const pendingRestart = $derived(
    settings && restartSettings ? findPendingRestart(restartSettings, settings) : [],
  );
  let openPageId = $state<PageId>('game-views');
  let isChangelogOpen = $state(false);

  // The native dialog gives Escape, focus trapping and the top layer for free.
  onMount(() => {
    dialog?.showModal();
    window.falconer
      .invoke('overlay:settings', null)
      .then((loaded) => {
        settings = loaded;
      })
      .catch((error: unknown) => Logger.error('settings could not be loaded', error));
    window.falconer
      .invoke('overlay:restart-settings', null)
      .then((running) => {
        restartSettings = running;
      })
      .catch((error: unknown) => Logger.error('restart settings could not be loaded', error));
  });

  /** "Restart now": main asks "Restart the app?" if it asks before closing. */
  function restart(): void {
    Logger.info('restart now asked', $state.snapshot(pendingRestart));
    window.falconer
      .invoke('overlay:restart', null)
      .catch((error: unknown) => Logger.error('restart could not be asked', error));
  }

  /** The window owns whether Settings is open: it hides the overlay once told. */
  function close(): void {
    window.falconer
      .invoke('overlay:close-settings', null)
      .catch((error: unknown) => Logger.error('settings could not be closed', error));
  }

  /** Shown at once; main applies it and saves it. */
  function save(next: AppSettings, change: object): void {
    settings = next;
    Logger.info('setting changed', change);
    window.falconer
      .invoke('overlay:save-settings', $state.snapshot(next))
      .catch((error: unknown) => Logger.error('settings could not be saved', error));
  }

  function changeGeneral(change: Partial<GeneralSettings>): void {
    if (settings) save({ ...settings, general: { ...settings.general, ...change } }, change);
  }

  /** Applied to every game view. */
  function changeGameViews(change: Partial<GameViewSettings>): void {
    if (settings) save({ ...settings, gameViews: { ...settings.gameViews, ...change } }, change);
  }

  /** Main shows them; the window plays their sounds. */
  function changeNotifications(change: Partial<NotificationSettings>): void {
    if (settings) {
      save({ ...settings, notifications: { ...settings.notifications, ...change } }, change);
    }
  }

  /** Main reads it at once: debug lines in the log from the next line on. */
  function changeDevMode(change: Partial<DevModeSettings>): void {
    if (settings) save({ ...settings, devMode: { ...settings.devMode, ...change } }, change);
  }

  /** Applied at once, in the window and every game page. */
  function changeKeyboard(keyboard: KeyboardBindings): void {
    if (settings) save({ ...settings, keyboard }, { keyboard });
  }

  /** Applied to every game view's inventory. */
  function changeLootColors(change: Partial<LootColorSettings>): void {
    if (settings) {
      const lootColors = { ...settings.gameViews.lootColors, ...change };
      save({ ...settings, gameViews: { ...settings.gameViews, lootColors } }, change);
    }
  }

  /** Applied to every game view's top bar. */
  function changeTopBar(change: Partial<TopBarSettings>): void {
    if (settings) {
      const topBar = { ...settings.gameViews.topBar, ...change };
      save({ ...settings, gameViews: { ...settings.gameViews, topBar } }, change);
    }
  }
</script>

<!--
  Over the game views: the backdrop dims them, and they keep running behind it. The window's top
  row stops moving the window while this is up; the height still keeps the X below that row, for a
  window page loaded again meanwhile, which doesn't know.
-->
<dialog
  bind:this={dialog}
  {@attach closeOnBackdropClick(close)}
  class="m-auto h-[min(620px,calc(100vh-128px))] w-[min(820px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface text-ink shadow-[0_16px_48px_rgb(0_0_0/60%)] backdrop:bg-black/60 open:flex"
  aria-label="Settings"
  oncancel={(event) => {
    event.preventDefault();
    close();
  }}
>
  <header class="flex items-center justify-between border-b border-line-strong py-2.5 pr-3 pl-4">
    <h2 class="text-[15px] font-semibold">Settings</h2>
    <button
      type="button"
      class="grid size-[26px] place-items-center rounded-md border border-line-strong bg-surface-raised text-ink-muted hover:border-focus hover:text-ink"
      title="Close (Esc)"
      aria-label="Close"
      onclick={close}
    >
      <X size={14} aria-hidden="true" />
    </button>
  </header>

  <div class="grid min-h-0 flex-1 grid-cols-[180px_1fr]">
    <nav class="flex flex-col gap-0.5 border-r border-line-strong bg-surface-sunken px-2 py-2.5">
      {#each PAGES as page (page.id)}
        <button
          type="button"
          class={[
            'flex h-[34px] items-center gap-2.5 rounded-md px-2.5 text-left',
            page.id === 'dev-mode' && 'mt-auto',
            openPageId === page.id
              ? 'bg-line text-ink'
              : 'text-ink-muted hover:bg-surface-raised',
          ]}
          aria-current={openPageId === page.id ? 'page' : undefined}
          onclick={() => (openPageId = page.id)}
        >
          <page.icon size={16} aria-hidden="true" />
          {page.label}
          {#if page.id === 'general' && pendingRestart.length > 0}
            <span class="ml-auto size-2 rounded-full bg-loss" title="Restart required">
              <span class="sr-only">Restart required</span>
            </span>
          {/if}
        </button>
      {/each}
    </nav>

    <div class="min-h-0 overflow-y-auto px-6 pt-2 pb-6">
      {#if settings && openPageId === 'general'}
        <GeneralSettingsPage
          settings={settings.general}
          onChange={changeGeneral}
          {pendingRestart}
          onRestart={restart}
          onShowChangelog={() => (isChangelogOpen = true)}
        />
      {:else if settings && openPageId === 'game-views'}
        <GameViewSettingsPage settings={settings.gameViews} onChange={changeGameViews} />
      {:else if settings && openPageId === 'top-bar'}
        <TopBarSettingsPage
          settings={settings.gameViews.topBar}
          simpleNavIcons={settings.gameViews.simpleNavIcons}
          onChange={changeTopBar}
          onSimpleNavIconsChange={(simpleNavIcons) => changeGameViews({ simpleNavIcons })}
        />
      {:else if settings && openPageId === 'loot'}
        <LootSettingsPage
          settings={settings.gameViews.lootColors}
          onChange={changeLootColors}
          huntLootList={settings.gameViews.huntLootList}
          onHuntLootList={(huntLootList) => changeGameViews({ huntLootList })}
        />
      {:else if settings && openPageId === 'notifications'}
        <NotificationsSettingsPage
          settings={settings.notifications}
          onChange={changeNotifications}
        />
      {:else if settings && openPageId === 'keyboard'}
        <KeyboardSettingsPage bindings={settings.keyboard} onChange={changeKeyboard} />
      {:else if settings && openPageId === 'dev-mode'}
        <DevModeSettingsPage settings={settings.devMode} onChange={changeDevMode} />
      {/if}
    </div>
  </div>

  {#if isChangelogOpen}
    <ChangelogDialog shows="all" onClose={() => (isChangelogOpen = false)} />
  {/if}
</dialog>
