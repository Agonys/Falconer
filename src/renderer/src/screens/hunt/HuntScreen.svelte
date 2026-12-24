<script lang="ts">
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
  import { huntEntries } from '@renderer/stores/huntEntries.svelte';
  import { huntFavorites } from '@renderer/stores/huntFavorites.svelte';
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import HuntAnalysis from './analysis/HuntAnalysis.svelte';
  import CurrentHunt from './CurrentHunt.svelte';
  import HuntDetail from './detail/HuntDetail.svelte';
  import HuntToolbar from './HuntToolbar.svelte';
  import HuntList from './list/HuntList.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const hunts = $derived(slotId ? huntLists.get(slotId) : null);
  const view = $derived(huntAnalyses.get(character.id).view);
  const openId = $derived(huntPages.openHunt(character.id));
  const openHunt = $derived(hunts?.find((hunt) => hunt.id === openId));
  const currentId = $derived(slotId ? huntEntries.get(slotId)?.place.huntId : null);
  const currentHunt = $derived(hunts?.find((hunt) => hunt.id === currentId));

  // The server sends the list by itself after `authenticate`: nothing is asked of the game.
  $effect(() => {
    if (slotId && !huntLists.get(slotId)) huntLists.load(slotId);
    if (slotId && !huntFavorites.get(slotId)) huntFavorites.load(slotId);
  });
</script>

{#if slotId && openHunt}
  {#key openHunt.id}
    <HuntDetail
      characterId={character.id}
      {slotId}
      hunt={openHunt}
      onBack={() => huntPages.close(character.id)}
    />
  {/key}
{:else}
  <!-- Only what the game said. -->
  {#if slotId && currentHunt}
    <CurrentHunt characterId={character.id} {slotId} hunt={currentHunt} />
  {:else if character.place}
    <p class="text-ink-muted">
      {character.name} is <strong>{character.activity.toLowerCase()}</strong> at
      <strong>{character.place}</strong>.
    </p>
  {:else}
    <p class="text-ink-muted">
      {character.name}: <strong>{character.activity.toLowerCase()}</strong>.
    </p>
  {/if}

  {#if slotId && hunts}
    <HuntToolbar characterId={character.id} {slotId} />
    {#if view === 'analysis'}
      <HuntAnalysis {character} {slotId} {hunts} />
    {:else}
      <HuntList {character} {slotId} {hunts} />
    {/if}
  {:else}
    <LoadingPanel {slotId} awaited="the hunt list" />
  {/if}
{/if}
