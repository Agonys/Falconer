<script lang="ts">
  import { characterWindows } from '@renderer/stores/characterWindows.svelte';
  import type { Character } from '@renderer/types/character';
  import CharacterWindow from './CharacterWindow.svelte';
  import { CHARACTER_WINDOWS } from './characterWindows';

  interface Props {
    character: Character;
    hasGuild: boolean;
  }

  let { character, hasGuild }: Props = $props();

  const COLUMNS = [0, 1, 2].map((column) =>
    CHARACTER_WINDOWS.filter((window) => window.column === column),
  );
  /** With two columns the first stands beside the other two. */
  const COLUMN_CLASSES = ['@min-[45rem]:row-span-2 @min-[61rem]:row-span-1', '', ''];
</script>

<!--
  The static layout: every window has its place and height, whatever it holds. One that is closed
  (or Expeditions without a guild) leaves its place empty.
-->
<div class="@container flex-none">
  <div
    class="grid grid-cols-1 items-start gap-2 @min-[45rem]:grid-cols-[repeat(2,minmax(22rem,1fr))]
      @min-[61rem]:grid-cols-[minmax(22rem,1fr)_minmax(22rem,1fr)_minmax(15rem,1fr)]"
  >
    {#each COLUMNS as windows, column (column)}
      <div class={['flex min-w-0 flex-col gap-2', COLUMN_CLASSES[column]]}>
        {#each windows as window (window.id)}
          {@const { id, label, body: Body, needsGuild } = window}
          {@const { actions: Actions, characterActions: CharacterActions } = window}
          {@const isShown = characterWindows.isOpen(character.id, id) && (!needsGuild || hasGuild)}
          <!-- Unseen rather than gone: it keeps exactly its room. -->
          <div
            class={[!isShown && 'invisible']}
            style:height={window.staticHeightPx && `${window.staticHeightPx}px`}
            inert={!isShown}
          >
            <CharacterWindow title={label} isFixed>
              {#snippet actions()}
                {#if Actions}<Actions />{/if}
                {#if CharacterActions}<CharacterActions {character} />{/if}
              {/snippet}
              <Body {character} />
            </CharacterWindow>
          </div>
        {/each}
      </div>
    {/each}
  </div>
</div>
