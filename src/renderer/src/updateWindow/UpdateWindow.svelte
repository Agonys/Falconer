<script lang="ts">
  import falconerMark from '@renderer/assets/falconer-mark.svg';
  import { Logger } from '@renderer/utils/Logger';
  import type { InvokeChannel } from '@shared/ipc/invokeChannels';
  import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
  import { onMount } from 'svelte';

  let updateState = $state<UpdateWindowState>({ kind: 'checking' });
  /** After a click, until main closes or restarts the window: no second click. */
  let isAnswered = $state(false);

  onMount(() => {
    let hasChanged = false;
    const stopListening = window.falconer.subscribe('update:state-changed', (state) => {
      hasChanged = true;
      updateState = state;
    });

    window.falconer
      .invoke('update:state', null)
      .then((state) => {
        // A change that came in meanwhile is newer.
        if (!hasChanged) updateState = state;
      })
      .catch((error: unknown) => Logger.error('update window: state could not be loaded', error));

    return stopListening;
  });

  function answer(channel: Extract<InvokeChannel, 'update:later' | 'update:install'>): void {
    isAnswered = true;
    window.falconer.invoke(channel, null).catch((error: unknown) => {
      Logger.error(`update window: ${channel} failed`, error);
      isAnswered = false;
    });
  }
</script>

<!-- The window has no frame: the whole page moves it, except the buttons. -->
<main
  class="flex h-screen flex-col items-center justify-center gap-3 bg-surface px-6 text-ink select-none [-webkit-app-region:drag]"
>
  <img src={falconerMark} alt="" class="h-14" />

  {#if updateState.kind === 'checking'}
    <h1 class="text-lg font-semibold">Falconer</h1>
    <p class="animate-pulse text-sm text-ink-muted">Checking for updates…</p>
  {:else if updateState.kind === 'downloading'}
    <h1 class="text-base font-semibold">Downloading {updateState.version}</h1>
    <div class="flex w-full items-center gap-2">
      <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
        <div class="h-full bg-focus transition-[width]" style:width="{updateState.percent}%"></div>
      </div>
      <span class="w-9 text-right text-xs text-ink-muted tabular-nums">{updateState.percent}%</span>
    </div>
  {:else}
    <h1 class="text-base font-semibold">{updateState.version} is ready</h1>
    <p class="text-sm text-ink-muted">Restart now, or it installs when you quit.</p>
  {/if}

  {#if updateState.kind !== 'checking'}
    <div class="flex gap-2 [-webkit-app-region:no-drag]">
      {#if updateState.kind === 'ready'}
        <button
          type="button"
          class="rounded-md bg-focus px-3 py-1.5 text-sm font-semibold text-surface disabled:opacity-50"
          disabled={isAnswered}
          onclick={() => answer('update:install')}>Update & restart</button
        >
      {/if}
      <button
        type="button"
        class="rounded-md border border-line-strong px-3 py-1.5 text-sm text-ink hover:bg-surface-raised disabled:opacity-50"
        disabled={isAnswered}
        onclick={() => answer('update:later')}>Later</button
      >
    </div>
  {/if}
</main>
