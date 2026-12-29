<script lang="ts">
  import { FrameRateCounter, shownFrameRate } from '@features/frameRate/renderer';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { ViewDefinition } from '@renderer/types/view';
  import AdventureHeader from './adventures/AdventureHeader.svelte';
  import AdventuresScreen from './adventures/AdventuresScreen.svelte';
  import BestiaryScreen from './bestiary/BestiaryScreen.svelte';
  import CharacterScreen from './character/CharacterScreen.svelte';
  import GuildScreen from './guild/GuildScreen.svelte';
  import { isCharacterLoaded } from './loading/isCharacterLoaded';
  import LoadingPanel from './loading/LoadingPanel.svelte';
  import MapScreen from './map/MapScreen.svelte';
  import MarketHeader from './market/MarketHeader.svelte';
  import MarketScreen from './market/MarketScreen.svelte';
  import PlaceholderScreen from './PlaceholderScreen.svelte';
  import PreyScreen from './prey/PreyScreen.svelte';
  import DiscordLink from './social/DiscordLink.svelte';
  import ReferralsButton from './social/ReferralsButton.svelte';
  import SocialScreen from './social/SocialScreen.svelte';

  interface Props {
    character: Character;
    view: ViewDefinition;
  }

  let { character, view }: Props = $props();

  /** The screens that show what our socket said of the character; the others don't wait. */
  const DATA_VIEW_IDS = ['character', 'hunt', 'map', 'prey', 'guild', 'bestiary', 'social', 'market'];

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  /** Not on a hidden pane: a counter there would keep the frame loop running. */
  const isFrameRateShown = $derived(
    shownFrameRate.isOn && slotId !== undefined && workspace.isOnScreen(slotId),
  );
  let scroller = $state<HTMLDivElement>();
  const isWaiting = $derived(
    DATA_VIEW_IDS.includes(view.id) &&
      !isCharacterLoaded(
        slotId ? ownConnections.statuses[slotId] : undefined,
        slotId ? workspace.inGame[slotId] : undefined,
      ),
  );
  /** Adventures' tabs stay put above what scrolls. */
  const adventuresSlotId = $derived(view.id === 'hunt' && !isWaiting ? slotId : undefined);
</script>

<!-- A minimal character's own screen, in its pane. -->
<div class="relative h-full">
  <div class="flex h-full flex-col rounded bg-surface">
    {#if adventuresSlotId}
      <AdventureHeader {view} characterId={character.id} slotId={adventuresSlotId} {scroller} />
    {/if}
    <div
      data-screen-scroll
      bind:this={scroller}
      class={[
        'flex min-h-0 flex-1 flex-col overflow-auto',
        view.id === 'market' ? '' : 'gap-3 p-4 @max-[520px]:gap-2 @max-[520px]:p-2.5',
      ]}
    >
      {#if !adventuresSlotId}
        <!-- The Market's tabs sit in the middle of the pane, whatever stands left and right. -->
        <div
          class={[
            'items-center gap-2',
            view.id === 'market'
              ? 'grid grid-cols-[1fr_auto_1fr] border-b border-line px-2.5 py-1 @max-[460px]:grid-cols-[1fr_auto]'
              : 'flex',
          ]}
        >
          <h3 class="flex items-center gap-2 text-lg font-bold @max-[520px]:text-[15px]">
            <view.icon class="text-ink-muted" size={18} aria-hidden="true" />{view.label}
          </h3>
          {#if view.id === 'market' && slotId && !isWaiting}
            {#key character.id}
              <MarketHeader characterId={character.id} {slotId} />
            {/key}
          {:else if view.id === 'social'}
            <div class="ml-auto flex items-center gap-2">
              {#if slotId && !isWaiting}
                <!-- One per character: an open window doesn't carry over. -->
                {#key character.id}
                  <ReferralsButton {slotId} />
                {/key}
              {/if}
              <DiscordLink />
            </div>
          {/if}
        </div>
      {/if}

      {#if isWaiting}
        <LoadingPanel {slotId} awaited={character.name} />
      {:else if view.id === 'character'}
        <CharacterScreen {character} />
      {:else if view.id === 'hunt' && slotId}
        <AdventuresScreen {character} {slotId} />
      {:else if view.id === 'map'}
        <!-- One per character: nothing shown of the one before carries over. -->
        {#key `${character.id}:${character.name}`}
          <MapScreen {character} />
        {/key}
      {:else if view.id === 'prey'}
        <PreyScreen {character} />
      {:else if view.id === 'guild'}
        <!-- One per character: a tab, a half-typed text or an answer doesn't carry over. -->
        {#key character.id}
          <GuildScreen {character} />
        {/key}
      {:else if view.id === 'market' && slotId}
        {#key character.id}
          <MarketScreen characterId={character.id} {slotId} />
        {/key}
      {:else if view.id === 'bestiary' && slotId}
        <BestiaryScreen {character} {slotId} />
      {:else if view.id === 'social'}
        <!-- One per character: a search or a refusal doesn't carry over. -->
        {#key character.id}
          <SocialScreen {character} />
        {/key}
      {:else}
        <PlaceholderScreen
          {view}
          note="Minimal mode only: in regular mode the game's own page has it."
        />
      {/if}
    </div>
  </div>

  {#if isFrameRateShown}
    <FrameRateCounter />
  {/if}
</div>
