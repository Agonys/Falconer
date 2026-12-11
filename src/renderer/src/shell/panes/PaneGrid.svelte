<script lang="ts">
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import Pane from './Pane.svelte';
</script>

<main
  class={[
    'grid min-h-0 min-w-0 gap-pane-gap p-pane-gap [grid-area:panes]',
    workspace.paneCount > 1 && 'grid-cols-2',
    workspace.paneCount > 2 && 'grid-rows-2',
  ]}
  {@attach overlayLayer.trackArea()}
>
  {#each workspace.paneSlots as slot (slot.id)}
    <div class="grid min-h-0 min-w-0">
      <Pane {slot} />
    </div>
  {/each}
</main>
