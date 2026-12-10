<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import ChoiceSetting from './ChoiceSetting.svelte';
  import { SETTINGS_PAGES } from './settingDefinitions';
  import { settingsStore } from './settingsStore.svelte';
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
  class="settings"
  aria-label="Settings"
  onclose={() => settingsStore.close()}
>
  <nav class="pages" aria-label="Settings pages">
    <h2 class="heading">Settings</h2>
    {#each SETTINGS_PAGES as candidate (candidate.id)}
      <button
        type="button"
        class="page-button"
        aria-current={candidate.id === page?.id ? 'page' : undefined}
        onclick={() => {
          settingsStore.pageId = candidate.id;
        }}
      >
        {candidate.title}
      </button>
    {/each}
  </nav>

  <section class="page">
    <header class="page-header">
      <div>
        <h3 class="title">{page?.title ?? 'Nothing here yet'}</h3>
        <p class="intro">{page?.intro ?? 'Settings arrive with the features they belong to.'}</p>
      </div>
      <button
        type="button"
        class="close"
        title="Close (Esc)"
        aria-label="Close"
        onclick={() => settingsStore.close()}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </header>

    <ul class="rows">
      {#each page?.settings ?? [] as setting (setting.key)}
        <li class="row">
          <div class="text">
            <span class="label">{setting.label}</span>
            <span class="description">{setting.description}</span>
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

<style>
  .settings {
    width: min(760px, calc(100vw - 48px));
    height: min(520px, calc(100vh - 48px));
    padding: 0;
    border: 1px solid var(--border-strong);
    border-radius: 10px;
    background: var(--surface);
    color: var(--ink);
  }

  .settings[open] {
    display: flex;
  }

  .settings::backdrop {
    background: rgb(0 0 0 / 60%);
  }

  .pages {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: 2px;
    width: 180px;
    padding: 16px 8px;
    border-right: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .heading {
    margin: 0 8px 12px;
    font-size: 15px;
  }

  .page-button {
    padding: 6px 10px;
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: none;
    text-align: left;
  }

  .page-button:hover {
    background: var(--surface);
  }

  .page-button[aria-current='page'] {
    border-color: var(--border-strong);
    background: var(--surface);
  }

  .page {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    padding: 16px 20px;
    overflow: auto;
  }

  .page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .title {
    margin: 0;
    font-size: 18px;
  }

  .intro {
    margin: 4px 0 12px;
    color: var(--ink-muted);
  }

  .close {
    display: grid;
    place-items: center;
    padding: 4px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface-raised);
  }

  .rows {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 0;
    border-top: 1px solid var(--border);
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .label {
    font-weight: 600;
  }

  .description {
    font-size: 12px;
    color: var(--ink-muted);
  }
</style>
