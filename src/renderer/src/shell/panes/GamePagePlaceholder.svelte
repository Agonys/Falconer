<script lang="ts">
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import { gameViewAreas } from '@renderer/stores/gameViewAreas.svelte';
  import type { Character } from '@renderer/types/character';

  interface Props {
    slotId: string;
    character: Character;
  }

  let { slotId, character }: Props = $props();
</script>

<!-- The game page is a native view in main, placed over this area; this shows while it loads. -->
<div
  class="flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded bg-stripes-game p-3 text-center text-mode-regular"
  {@attach gameViewAreas.track(slotId)}
>
  <strong>{character.name}'s game page</strong>
  <LoadingSpinner size="lg" class="text-ink-muted" />
</div>
