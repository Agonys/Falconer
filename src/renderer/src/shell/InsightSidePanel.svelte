<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import ScreenView from './screens/ScreenView.svelte';
  import type { Character, ViewDefinition } from './types';
  import { GAME_PAGE_VIEW_ID } from './views';
  import { workspace } from './workspace.svelte';

  interface Props {
    character: Character;
    view: ViewDefinition;
  }

  let { character, view }: Props = $props();
</script>

<aside class="side-panel">
  <button
    type="button"
    class="close"
    title="Close the panel"
    aria-label="Close the panel"
    onclick={() => workspace.openView(character.id, GAME_PAGE_VIEW_ID)}
  >
    <X size={14} aria-hidden="true" />
  </button>
  <ScreenView {character} {view} replacesGamePage={false} />
</aside>

<style>
  .side-panel {
    position: relative;
    flex: none;
    width: 340px;
    container-type: inline-size;
  }

  .close {
    position: absolute;
    top: 6px;
    right: 6px;
    z-index: 1;
    display: grid;
    place-items: center;
    padding: 3px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface-raised);
  }
</style>
