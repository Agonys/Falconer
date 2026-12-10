<script lang="ts">
  import type { Character, ViewDefinition } from '../types';
  import { GAME_PAGE_VIEW_ID } from '../views';
  import { workspace } from '../workspace.svelte';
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

<div class="screen">
  {#if replacesGamePage}
    <div class="notice">
      <span>The game page is still loaded and connected behind this view.</span>
      <button type="button" onclick={() => workspace.openView(character.id, GAME_PAGE_VIEW_ID)}>
        Back to game
      </button>
    </div>
  {/if}

  <h3 class="title"><view.icon class="icon" size={18} aria-hidden="true" />{view.label}</h3>

  {#if view.id === 'session'}
    <SessionScreen {character} />
  {:else if view.id === 'hunt'}
    <HuntScreen {character} />
  {:else}
    <PlaceholderScreen {view} />
  {/if}
</div>

<style>
  .screen {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
    padding: 16px;
    overflow: auto;
    border-radius: 4px;
    background: var(--surface);
  }

  .notice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 10px;
    border: 1px solid var(--mode-regular);
    border-radius: 4px;
    font-size: 12px;
    color: var(--mode-regular);
  }

  .notice button {
    flex: none;
    padding: 2px 8px;
    border: 1px solid var(--mode-regular);
    border-radius: 4px;
    background: none;
  }

  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 18px;
  }

  .title :global(.icon) {
    color: var(--ink-muted);
  }

  @container (max-width: 520px) {
    .screen {
      gap: 8px;
      padding: 10px;
    }

    .title {
      font-size: 15px;
    }
  }
</style>
