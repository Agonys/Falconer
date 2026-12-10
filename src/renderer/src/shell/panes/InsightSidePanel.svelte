<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { GAME_PAGE_VIEW_ID } from '@renderer/definitions/views';
  import ScreenView from '@renderer/screens/ScreenView.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { ViewDefinition } from '@renderer/types/view';

  interface Props {
    character: Character;
    view: ViewDefinition;
  }

  let { character, view }: Props = $props();
</script>

<aside class="@container relative w-[340px] flex-none">
  <button
    type="button"
    class="absolute top-1.5 right-1.5 z-1 grid place-items-center rounded border border-line bg-surface-raised p-[3px]"
    title="Close the panel"
    aria-label="Close the panel"
    onclick={() => workspace.openView(character.id, GAME_PAGE_VIEW_ID)}
  >
    <X size={14} aria-hidden="true" />
  </button>
  <ScreenView {character} {view} replacesGamePage={false} />
</aside>
