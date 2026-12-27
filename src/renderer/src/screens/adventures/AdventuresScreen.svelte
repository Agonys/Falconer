<script lang="ts">
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { Character } from '@renderer/types/character';
  import { adventurePageList } from './adventurePageList';

  interface Props {
    character: Character;
    slotId: string;
  }

  let { character, slotId }: Props = $props();

  const page = $derived(
    adventurePageList.find(({ id }) => id === adventurePages.tab(character.id)),
  );
</script>

{#if page}
  <page.screen {character} {slotId} />
{/if}
