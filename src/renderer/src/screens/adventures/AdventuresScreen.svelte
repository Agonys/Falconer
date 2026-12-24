<script lang="ts">
  import HuntScreen from '@renderer/screens/hunt/HuntScreen.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import type { Character } from '@renderer/types/character';
  import BossesView from './BossesView.svelte';

  interface Props {
    character: Character;
    slotId: string;
  }

  let { character, slotId }: Props = $props();
</script>

{#if adventurePages.tab(character.id) === 'bosses'}
  <BossesView characterId={character.id} {slotId} />
{:else}
  <HuntScreen {character} />
{/if}
