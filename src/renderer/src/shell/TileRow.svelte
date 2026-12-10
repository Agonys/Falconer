<script lang="ts">
  import Settings from '@lucide/svelte/icons/settings';
  import logoUrl from '../assets/falconer-logo.svg';
  import markUrl from '../assets/falconer-mark.svg';
  import LayoutPicker from './LayoutPicker.svelte';
  import SlotTile from './SlotTile.svelte';
  import { settingsStore } from './settings/settingsStore.svelte';
  import { workspace } from './workspace.svelte';
</script>

<div class="brand">
  {#if workspace.isRailExpanded}
    <img class="logo" src={logoUrl} alt="Falconer" />
  {:else}
    <img class="mark" src={markUrl} alt="Falconer" />
  {/if}
</div>

<header class="tile-row">
  <div class="tiles">
    {#each workspace.slots as slot (slot.id)}
      <div class="tile-slot">
        <SlotTile {slot} />
      </div>
    {/each}
  </div>

  <LayoutPicker />

  <button
    type="button"
    class="settings-button"
    title="Settings"
    aria-label="Settings"
    onclick={() => settingsStore.open()}
  >
    <Settings size={17} aria-hidden="true" />
  </button>
</header>

<style>
  .brand {
    grid-area: brand;
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .logo {
    width: 140px;
  }

  .mark {
    height: 32px;
  }

  .tile-row {
    grid-area: tiles;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 0 12px 0 var(--pane-gap);
    border-bottom: 1px solid var(--border);
    background: var(--surface-raised);
  }

  .tiles {
    display: flex;
    flex: 1;
    gap: var(--pane-gap);
    min-width: 0;
  }

  .settings-button {
    display: grid;
    place-items: center;
    width: var(--tool-button-width);
    height: var(--tool-button-height);
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
  }

  .settings-button:hover {
    border-color: var(--border-strong);
  }

  .tile-slot {
    container: tile / inline-size;
    display: flex;
    flex: 1;
    min-width: 0;
    max-width: 320px;
  }

</style>
