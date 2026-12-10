<script lang="ts">
  import Pane from './Pane.svelte';
  import { workspace } from './workspace.svelte';
</script>

<main class="pane-grid {workspace.layoutId}">
  {#each workspace.paneSlots as slot (slot.id)}
    <div class="pane-slot">
      <Pane {slot} />
    </div>
  {/each}
</main>

<style>
  .pane-grid {
    grid-area: panes;
    display: grid;
    gap: var(--pane-gap);
    min-width: 0;
    min-height: 0;
    padding: var(--pane-gap);
  }

  .pane-slot {
    display: grid;
    min-width: 0;
    min-height: 0;
  }

  .columns {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
</style>
