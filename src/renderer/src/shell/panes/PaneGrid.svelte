<script lang="ts">
  import { overlayLayer } from '@renderer/stores/overlayLayer.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import Pane from './Pane.svelte';
  import { sortForDom } from './sortForDom';
</script>

<main
  class={[
    'grid min-h-0 min-w-0 gap-pane-gap p-pane-gap [grid-area:panes]',
    workspace.paneCount > 1 && 'grid-cols-2',
    workspace.paneCount > 2 && 'grid-rows-2',
  ]}
  {@attach overlayLayer.trackArea()}
>
  {#each sortForDom(workspace.mountedSlots) as slot (slot.id)}
    <div
      class={['min-h-0 min-w-0', workspace.isOnScreen(slot.id) ? 'grid' : 'hidden']}
      style:order={workspace.paneSlotIds.indexOf(slot.id)}
    >
      <Pane {slot} />
    </div>
  {/each}
</main>
