<script lang="ts">
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import HuntAnalysis from './analysis/HuntAnalysis.svelte';
  import CurrentHunt from './CurrentHunt.svelte';
  import HuntDetail from './detail/HuntDetail.svelte';
  import HuntToolbar from './HuntToolbar.svelte';
  import HuntList from './list/HuntList.svelte';
  import HuntRoute from './route/HuntRoute.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const hunts = $derived(slotId ? ownViews.get(slotId, 'huntCatalog') : null);
  const view = $derived(huntAnalyses.get(character.id).view);
  const openId = $derived(huntPages.openHunt(character.id));
  const openHunt = $derived(hunts?.find((hunt) => hunt.id === openId));
  const currentId = $derived(slotId ? ownViews.get(slotId, 'huntEntry')?.place.huntId : null);
  const currentHunt = $derived(hunts?.find((hunt) => hunt.id === currentId));

  // The server sends the list by itself after `authenticate`: nothing is asked of the game.
  $effect(() => {
    if (slotId && !ownViews.get(slotId, 'huntCatalog')) ownViews.load(slotId, 'huntCatalog');
    if (slotId && !ownViews.get(slotId, 'huntFavorites')) ownViews.load(slotId, 'huntFavorites');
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
    {:else if view === 'route'}
      <HuntRoute
        characterId={character.id}
        characterName={character.name}
        {slotId}
        {hunts}
      />
    {:else}
      <HuntList {character} {slotId} {hunts} />
    {/if}
  {:else}
    <LoadingPanel {slotId} awaited="the hunt list" />
  {/if}
{/if}
