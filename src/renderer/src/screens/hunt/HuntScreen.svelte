<script lang="ts">
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import HuntDetail from './detail/HuntDetail.svelte';
  import HuntList from './list/HuntList.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const openId = $derived(huntPages.openHunt(character.id));
  const openHunt = $derived(
    slotId ? huntLists.get(slotId)?.find((hunt) => hunt.id === openId) : undefined,
  );
</script>

{#if slotId && openHunt}
  {#key openHunt.id}
    <HuntDetail {slotId} hunt={openHunt} onBack={() => huntPages.close(character.id)} />
  {/key}
{:else}
  <!-- Only what the game said. -->
  {#if character.place}
    <p class="text-ink-muted">
      {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
      <strong>{character.place}</strong>.
    </p>
  {:else}
    <p class="text-ink-muted">
      {character.name}: <strong>{character.activity.toLowerCase()}</strong>.
    </p>
  {/if}

  <HuntList {character} />
{/if}
