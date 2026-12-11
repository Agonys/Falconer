<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { log } from '@renderer/utils/log';
  import { onMount } from 'svelte';

  let dialog: HTMLDialogElement | undefined = $state();

  // The native dialog gives Escape, focus trapping and the top layer for free.
  onMount(() => dialog?.showModal());

  /** The window owns whether Settings is open: it hides the overlay once told. */
  function close(): void {
    window.falconer
      .invoke('overlay:close-settings', null)
      .catch((error: unknown) => log.error('settings could not be closed', error));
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
        <p class="mt-1 text-ink-muted">Settings arrive with the features they belong to.</p>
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
  </section>
</dialog>
