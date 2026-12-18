<script lang="ts">
  import type { Character } from '@renderer/types/character';
  import HuntList from './hunt/HuntList.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();
</script>

<!-- Only what the game said. -->
{#if character.place}
  <p class="text-ink-muted">
    {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
    <strong>{character.place}</strong>.
  </p>
{:else}
  <p class="text-ink-muted">{character.name}: <strong>{character.activity.toLowerCase()}</strong>.</p>
{/if}

<HuntList {character} />
