<script lang="ts">
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { characterWindows } from '@renderer/stores/characterWindows.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { onMount } from 'svelte';
  import CharacterGrid from './CharacterGrid.svelte';
  import { CHARACTER_WINDOWS } from './characterWindows';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const openWindows = $derived(
    CHARACTER_WINDOWS.filter(({ id }) => characterWindows.isOpen(character.id, id)),
  );

  onMount(() => {
    const slot = workspace.slots.find((candidate) => candidate.character?.id === character.id);
    if (slot) characterSheets.load(slot.id);
  });
</script>

<fieldset class="flex flex-none flex-wrap gap-1" aria-label="Windows">
  {#each CHARACTER_WINDOWS as { id, label, icon: Icon } (id)}
    {@const isOpen = characterWindows.isOpen(character.id, id)}
    <button
      type="button"
      class={[
        'flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs hover:border-focus',
        isOpen ? 'border-line-strong bg-line text-ink' : 'border-line text-ink-muted',
      ]}
      aria-pressed={isOpen}
      onclick={() => characterWindows.toggle(character.id, id)}
    >
      <Icon size={14} aria-hidden="true" />{label}
    </button>
  {/each}
</fieldset>

<CharacterGrid {character} windows={openWindows} />
{#if openWindows.length === 0}
  <p class="text-ink-muted">Every window is closed: the buttons above open them.</p>
{/if}
