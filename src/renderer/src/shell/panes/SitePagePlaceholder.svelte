<script lang="ts">
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import { gameViewAreas } from '@renderer/stores/gameViewAreas.svelte';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();
</script>

<!-- The site's page is a native view in main, placed over this area; this shows while it loads. -->
<div
  {@attach gameViewAreas.track(slotId)}
  class="flex h-full flex-col items-center justify-center gap-1.5 rounded bg-stripes-site p-3 text-center text-ink-muted"
>
  <strong class="text-ink">The site's page</strong>
  <LoadingSpinner size="lg" />
</div>
