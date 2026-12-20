<script lang="ts">
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import Rows2 from '@lucide/svelte/icons/rows-2';
  import { workspace } from '@renderer/stores/workspace.svelte';

  /** What a click gives, said and drawn. */
  const next = $derived(
    workspace.isEquipmentSideBySide
      ? { icon: Rows2, label: 'Stack the bags under the equipment' }
      : { icon: Columns2, label: 'Put the bags beside the equipment' },
  );
</script>

<button
  type="button"
  class="grid size-6 flex-none cursor-pointer place-items-center rounded text-ink-muted hover:bg-line hover:text-ink"
  title={next.label}
  aria-label={next.label}
  onclick={() => workspace.toggleEquipmentSideBySide()}
>
  <next.icon size={14} aria-hidden="true" />
</button>
