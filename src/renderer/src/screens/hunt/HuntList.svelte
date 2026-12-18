<script lang="ts">
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import HuntTile from './HuntTile.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const hunts = $derived(slotId ? huntLists.get(slotId) : null);

  // The server sends the list by itself after `authenticate`: nothing is asked of the game.
  $effect(() => {
    if (slotId && !huntLists.get(slotId)) huntLists.load(slotId);
  });
</script>

{#if hunts}
  <ul class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3" aria-label="Hunts">
    {#each hunts as hunt (hunt.id)}
      <HuntTile {hunt} />
    {/each}
  </ul>
{:else}
  <LoadingPanel {slotId} awaited="the hunt list" />
{/if}
