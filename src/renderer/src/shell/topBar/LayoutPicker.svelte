<script lang="ts">
  import { LAYOUTS } from '@renderer/definitions/layouts';
  import { workspace } from '@renderer/stores/workspace.svelte';
</script>

<fieldset class="flex gap-1 [-webkit-app-region:no-drag]">
  <legend class="sr-only">Layout</legend>
  {#each LAYOUTS as layout (layout.id)}
    <button
      type="button"
      class="group grid h-tool-button-h w-tool-button-w place-items-center rounded border border-line bg-surface aria-pressed:border-focus"
      title={layout.label}
      aria-label={layout.label}
      aria-pressed={workspace.layoutId === layout.id}
      onclick={() => workspace.pickLayout(layout.id)}
    >
      <span
        class={[
          'grid h-4 w-[22px] gap-0.5',
          layout.paneCount > 1 && 'grid-cols-2',
          layout.paneCount > 2 && 'grid-rows-2',
        ]}
      >
        {#each { length: layout.paneCount } as _, cellIndex (cellIndex)}
          <span class="rounded-[2px] bg-ink-muted group-aria-pressed:bg-focus"></span>
        {/each}
      </span>
    </button>
  {/each}
</fieldset>
