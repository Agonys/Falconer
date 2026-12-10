<script lang="ts">
  import { LAYOUTS } from './layouts';
  import { workspace } from './workspace.svelte';
</script>

<fieldset class="picker">
  <legend class="legend">Layout</legend>
  {#each LAYOUTS as layout (layout.id)}
    <button
      type="button"
      class="option"
      title={layout.label}
      aria-label={layout.label}
      aria-pressed={workspace.layoutId === layout.id}
      onclick={() => workspace.setLayout(layout.id)}
    >
      <span class="icon {layout.id}">
        {#each { length: layout.paneCount } as _, cellIndex (cellIndex)}
          <span class="cell"></span>
        {/each}
      </span>
    </button>
  {/each}
</fieldset>

<style>
  .picker {
    display: flex;
    gap: 4px;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .legend {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .option {
    display: grid;
    place-items: center;
    width: var(--tool-button-width);
    height: var(--tool-button-height);
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
  }

  .option[aria-pressed='true'] {
    border-color: var(--focus);
  }

  .icon {
    display: grid;
    gap: 2px;
    width: 22px;
    height: 16px;
  }

  .columns {
    grid-template-columns: 1fr 1fr;
  }

  .grid {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
  }

  .cell {
    border-radius: 2px;
    background: var(--ink-muted);
  }

  .option[aria-pressed='true'] .cell {
    background: var(--focus);
  }
</style>
