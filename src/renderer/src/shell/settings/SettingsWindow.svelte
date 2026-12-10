<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { SETTINGS_PAGES } from '@renderer/definitions/settings';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import ChoiceSetting from './ChoiceSetting.svelte';
  import ToggleSetting from './ToggleSetting.svelte';

  let dialog: HTMLDialogElement | undefined = $state();

  const page = $derived(
    SETTINGS_PAGES.find((candidate) => candidate.id === settingsStore.pageId) ??
      SETTINGS_PAGES.at(0),
  );

  // The native dialog gives Escape, focus trapping and the top layer for free.
  $effect(() => {
    if (!dialog) return;

    if (settingsStore.isOpen && !dialog.open) dialog.showModal();
    if (!settingsStore.isOpen && dialog.open) dialog.close();
  });
</script>

<!-- In the real app the game pages are hidden while this is open: nothing can be drawn over them. -->
<dialog
  bind:this={dialog}
  class="m-auto h-[min(520px,calc(100vh-48px))] w-[min(760px,calc(100vw-48px))] rounded-[10px] border border-line-strong bg-surface text-ink backdrop:bg-black/60 open:flex"
  aria-label="Settings"
  onclose={() => settingsStore.close()}
>
  <nav
    class="flex w-45 flex-none flex-col gap-0.5 border-r border-line bg-surface-raised px-2 py-4"
    aria-label="Settings pages"
  >
    <h2 class="mx-2 mb-3 text-[15px] font-bold">Settings</h2>
    {#each SETTINGS_PAGES as candidate (candidate.id)}
      <button
        type="button"
        class="rounded-md border border-transparent px-2.5 py-1.5 text-left hover:bg-surface aria-[current=page]:border-line-strong aria-[current=page]:bg-surface"
        aria-current={candidate.id === page?.id ? 'page' : undefined}
        onclick={() => {
          settingsStore.pageId = candidate.id;
        }}
      >
        {candidate.title}
      </button>
    {/each}
  </nav>

  <section class="flex min-w-0 flex-1 flex-col overflow-auto px-5 py-4">
    <header class="flex items-start justify-between gap-3">
      <div>
        <h3 class="text-lg font-bold">{page?.title ?? 'Nothing here yet'}</h3>
        <p class="mt-1 mb-3 text-ink-muted">
          {page?.intro ?? 'Settings arrive with the features they belong to.'}
        </p>
      </div>
      <button
        type="button"
        class="grid place-items-center rounded border border-line bg-surface-raised p-1"
        title="Close (Esc)"
        aria-label="Close"
        onclick={() => settingsStore.close()}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </header>

    <ul class="flex flex-col">
      {#each page?.settings ?? [] as setting (setting.key)}
        <li class="flex items-center justify-between gap-4 border-t border-line py-3">
          <div class="flex flex-col gap-0.5">
            <span class="font-semibold">{setting.label}</span>
            <span class="text-xs text-ink-muted">{setting.description}</span>
          </div>
          {#if setting.kind === 'toggle'}
            <ToggleSetting {setting} />
          {:else}
            <ChoiceSetting {setting} />
          {/if}
        </li>
      {/each}
    </ul>
  </section>
</dialog>
