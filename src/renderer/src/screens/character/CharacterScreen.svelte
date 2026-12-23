<script lang="ts">
  import { setWearer } from '@renderer/components/itemTooltip/wearerContext';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { characterWindows } from '@renderer/stores/characterWindows.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { onMount } from 'svelte';
  import CharacterGrid from './CharacterGrid.svelte';
  import { CHARACTER_WINDOWS } from './characterWindows';
  import DispatchDialog from './DispatchDialog.svelte';
  import DepotDialog from './depot/DepotDialog.svelte';
  import StaticLayoutToggle from './StaticLayoutToggle.svelte';
  import StaticWindows from './StaticWindows.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(
    workspace.slots.find((slot) => slot.character?.id === character.id)?.id,
  );
  const sheet = $derived(slotId ? characterSheets.get(slotId) : null);
  const hasGuild = $derived(Boolean(slotId && characterSheets.get(slotId)?.expeditions));
  const windows = $derived(
    CHARACTER_WINDOWS.filter(({ needsGuild }) => !needsGuild || hasGuild),
  );
  const isStatic = $derived(workspace.staticLayoutCharacterIds.includes(character.id));
  const isDispatching = $derived(dispatchLoot.openCharacterId === character.id);
  /** Kept by main until the player closes it: it is there again on the way back. */
  const isDepotOpen = $derived(Boolean(sheet?.depot));
  const openWindows = $derived(
    windows.filter(({ id }) => characterWindows.isOpen(character.id, id)),
  );

  // Item tooltips compare with what this character wears.
  setWearer(() => ({
    level: character.level,
    vocation: character.vocation,
    skills: sheet?.attributes?.skills ?? [],
    equipment: sheet?.inventory?.equipment ?? {},
  }));

  onMount(() => {
    if (slotId) characterSheets.load(slotId);

    // Left open on another screen, it would be there on the way back.
    return () => dispatchLoot.close();
  });
</script>

<!-- Nothing behind an open window of ours takes a click or the keyboard. -->
<div class="contents" inert={isDispatching || isDepotOpen}>
  <fieldset class="flex flex-none flex-wrap gap-1" aria-label="Windows">
    {#each windows as { id, label, icon: Icon } (id)}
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
    <StaticLayoutToggle characterId={character.id} />
  </fieldset>

  {#if isStatic}
    <StaticWindows {character} {hasGuild} />
  {:else}
    <CharacterGrid {character} windows={openWindows} />
  {/if}
  {#if openWindows.length === 0 && !isStatic}
    <p class="text-ink-muted">Every window is closed: the buttons above open them.</p>
  {/if}
</div>

{#if slotId && sheet && isDispatching}
  <DispatchDialog {slotId} {sheet} />
{/if}
{#if slotId && sheet && isDepotOpen}
  <DepotDialog {slotId} {sheet} />
{/if}
