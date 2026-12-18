<script lang="ts">
  import type { Character } from '@renderer/types/character';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<!-- Only what the game said: the hunt list itself comes with minimal mode (step F). -->
{#if character.place}
  <p class="text-ink-muted">
    {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
    <strong>{character.place}</strong>.
  </p>
{:else if character.activity}
  <p class="text-ink-muted">{character.name}: <strong>{character.activity.toLowerCase()}</strong>.</p>
{/if}

<div
  class="grid flex-1 place-items-center rounded-md border border-dashed border-line-strong p-4 text-center text-ink-muted"
>
  Our Hunt screen goes here, with minimal mode.
</div>
