<script lang="ts">
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<p class="text-xs text-ink-muted">{character.name}'s prey isn't shown here yet: the Prey screen has it.</p>
