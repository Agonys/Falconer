<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { log } from '@renderer/utils/log';
  import type { AppSettings, GameViewSettings } from '@shared/settings/AppSettings';
  import { onMount } from 'svelte';
  import GameViewSettingsPage from './settings/GameViewSettingsPage.svelte';

  let dialog: HTMLDialogElement | undefined = $state();
  let settings = $state<AppSettings | null>(null);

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
  class="m-auto h-[min(520px,calc(100vh-48px))] w-[min(760px,calc(100vw-48px))] rounded-[10px] border border-line-strong bg-surface text-ink backdrop:bg-black/60 open:flex"
  aria-label="Settings"
  oncancel={(event) => {
    event.preventDefault();
    close();
  }}
>
  <section class="flex min-w-0 flex-1 flex-col px-5 py-4">
    <header class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold">Settings</h2>
        <p class="mt-1 text-ink-muted">Game views: applied to every character's game page.</p>
      </div>
      <button
        type="button"
        class="grid place-items-center rounded border border-line bg-surface-raised p-1"
        title="Close (Esc)"
        aria-label="Close"
        onclick={close}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </header>
    <div class="-mr-2 min-h-0 flex-1 overflow-y-auto pr-2">
      {#if settings}
        <GameViewSettingsPage settings={settings.gameViews} onChange={changeGameViews} />
      {/if}
    </div>
  </section>
</dialog>
