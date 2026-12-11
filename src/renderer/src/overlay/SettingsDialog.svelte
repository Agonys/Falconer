<script lang="ts">
  import Gamepad from '@lucide/svelte/icons/gamepad-2';
  import X from '@lucide/svelte/icons/x';
  import { log } from '@renderer/utils/log';
  import type { AppSettings, GameViewSettings } from '@shared/settings/AppSettings';
  import { onMount } from 'svelte';
  import GameViewSettingsPage from './settings/GameViewSettingsPage.svelte';

  /** The side menu. General and About come with C6 (docs/steps.md). */
  const PAGES = [{ id: 'game-views', label: 'Game views', icon: Gamepad }] as const;

  type PageId = (typeof PAGES)[number]['id'];

  let dialog: HTMLDialogElement | undefined = $state();
  let settings = $state<AppSettings | null>(null);
  let openPageId = $state<PageId>('game-views');

  // The native dialog gives Escape, focus trapping and the top layer for free.
  onMount(() => {
    dialog?.showModal();
    window.falconer
      .invoke('overlay:settings', null)
      .then((loaded) => {
        settings = loaded;
      })
      .catch((error: unknown) => log.error('settings could not be loaded', error));
  });

  /** The window owns whether Settings is open: it hides the overlay once told. */
  function close(): void {
    window.falconer
      .invoke('overlay:close-settings', null)
      .catch((error: unknown) => log.error('settings could not be closed', error));
  }

  /** Shown at once; main applies it to every game view and saves it. */
  function changeGameViews(change: Partial<GameViewSettings>): void {
    if (!settings) return;

    const next: AppSettings = { ...settings, gameViews: { ...settings.gameViews, ...change } };
    settings = next;
    log.info('setting changed', change);
    window.falconer
      .invoke('overlay:save-settings', $state.snapshot(next))
      .catch((error: unknown) => log.error('settings could not be saved', error));
  }
</script>

<!-- Over the game views: the backdrop dims them, and they keep running behind it. -->
<dialog
  bind:this={dialog}
  class="m-auto h-[min(620px,calc(100vh-64px))] w-[min(820px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface text-ink shadow-[0_16px_48px_rgb(0_0_0/60%)] backdrop:bg-black/60 open:flex"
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
            openPageId === page.id
              ? 'bg-line text-ink'
              : 'text-ink-muted hover:bg-surface-raised',
          ]}
          aria-current={openPageId === page.id ? 'page' : undefined}
          onclick={() => (openPageId = page.id)}
        >
          <page.icon size={16} aria-hidden="true" />
          {page.label}
        </button>
      {/each}
    </nav>

    <div class="min-h-0 overflow-y-auto px-6 pt-2 pb-6">
      {#if settings && openPageId === 'game-views'}
        <GameViewSettingsPage settings={settings.gameViews} onChange={changeGameViews} />
      {/if}
    </div>
  </div>
</dialog>
