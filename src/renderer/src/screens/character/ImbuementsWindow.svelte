<script lang="ts">
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<p class="text-xs text-ink-muted">{character.name}'s imbuements aren't shown here yet.</p>
