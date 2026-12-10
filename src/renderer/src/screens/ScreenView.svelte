<script lang="ts">
  import { GAME_PAGE_VIEW_ID } from '@renderer/definitions/views';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { ViewDefinition } from '@renderer/types/view';
  import HuntScreen from './HuntScreen.svelte';
  import PlaceholderScreen from './PlaceholderScreen.svelte';
  import SessionScreen from './SessionScreen.svelte';

  interface Props {
    character: Character;
    view: ViewDefinition;
    /** A regular character's Insight view in a split layout: the game page waits behind it. */
    replacesGamePage: boolean;
  }

  let { character, view, replacesGamePage }: Props = $props();
</script>

<div
  class="flex h-full flex-col gap-3 overflow-auto rounded bg-surface p-4 @max-[520px]:gap-2 @max-[520px]:p-2.5"
>
  {#if replacesGamePage}
    <div
      class="flex items-center justify-between gap-2 rounded border border-mode-regular px-2.5 py-1.5 text-xs text-mode-regular"
    >
      <span>The game page is still loaded and connected behind this view.</span>
      <button
        type="button"
        class="flex-none rounded border border-mode-regular px-2 py-0.5"
        onclick={() => workspace.openView(character.id, GAME_PAGE_VIEW_ID)}
      >
        Back to game
      </button>
    </div>
  {/if}

  <h3 class="flex items-center gap-2 text-lg font-bold @max-[520px]:text-[15px]">
    <view.icon class="text-ink-muted" size={18} aria-hidden="true" />{view.label}
  </h3>

  {#if view.id === 'session'}
    <SessionScreen {character} />
  {:else if view.id === 'hunt'}
    <HuntScreen {character} />
  {:else}
    <PlaceholderScreen {view} />
  {/if}
</div>
