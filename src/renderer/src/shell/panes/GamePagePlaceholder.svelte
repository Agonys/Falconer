<script lang="ts">
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<div
  class="flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded bg-stripes-game p-3 text-center text-mode-regular"
>
  <strong>{character.name}'s game page</strong>
  <span class="text-xs text-ink-muted">
    The real one is a native view here: nothing can be drawn over it.
  </span>
</div>
