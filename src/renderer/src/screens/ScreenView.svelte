<script lang="ts">
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { ViewDefinition } from '@renderer/types/view';
  import CharacterScreen from './character/CharacterScreen.svelte';
  import HuntScreen from './hunt/HuntScreen.svelte';
  import { isCharacterLoaded } from './loading/isCharacterLoaded';
  import LoadingPanel from './loading/LoadingPanel.svelte';
  import MapScreen from './map/MapScreen.svelte';
  import PlaceholderScreen from './PlaceholderScreen.svelte';
  import PreyScreen from './prey/PreyScreen.svelte';

  interface Props {
    character: Character;
    view: ViewDefinition;
  }

  let { character, view }: Props = $props();

  /** The screens that show what our socket said of the character; the others don't wait. */
  const DATA_VIEW_IDS = ['character', 'hunt', 'map', 'prey'];

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const isWaiting = $derived(
    DATA_VIEW_IDS.includes(view.id) &&
      !isCharacterLoaded(
        slotId ? ownConnections.statuses[slotId] : undefined,
        slotId ? workspace.inGame[slotId] : undefined,
      ),
  );
</script>

<!-- A minimal character's own screen, in its pane. -->
<div class="relative h-full">
  <div
    data-screen-scroll
    class="flex h-full flex-col gap-3 overflow-auto rounded bg-surface p-4 @max-[520px]:gap-2 @max-[520px]:p-2.5"
  >
    <h3 class="flex items-center gap-2 text-lg font-bold @max-[520px]:text-[15px]">
      <view.icon class="text-ink-muted" size={18} aria-hidden="true" />{view.label}
    </h3>

    {#if isWaiting}
      <LoadingPanel {slotId} awaited={character.name} />
    {:else if view.id === 'character'}
      <CharacterScreen {character} />
    {:else if view.id === 'hunt'}
      <HuntScreen {character} />
    {:else if view.id === 'map'}
      <!-- One per character: nothing shown of the one before carries over. -->
      {#key character.id}
        <MapScreen {character} />
      {/key}
    {:else if view.id === 'prey'}
      <PreyScreen {character} />
    {:else}
      <PlaceholderScreen
        {view}
        note="Minimal mode only: in regular mode the game's own page has it."
      />
    {/if}
  </div>
</div>
