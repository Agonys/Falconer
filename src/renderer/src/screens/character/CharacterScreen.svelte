<script lang="ts">
  import Settings from '@lucide/svelte/icons/settings';
  import { setWearer } from '@renderer/components/itemTooltip/wearerContext';
  import { characterWindows } from '@renderer/stores/characterWindows.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { onMount } from 'svelte';
  import { countColumns } from './arrangeWindows';
  import CharacterGrid from './CharacterGrid.svelte';
  import { CHARACTER_WINDOWS } from './characterWindows';
  import DispatchDialog from './DispatchDialog.svelte';
  import DepotDialog from './depot/DepotDialog.svelte';
  import ImbuingDialog from './imbuing/ImbuingDialog.svelte';
  import LayoutSettingsDialog from './LayoutSettingsDialog.svelte';
  import StaticWindows from './StaticWindows.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(
    workspace.slots.find((slot) => slot.character?.id === character.id)?.id,
  );
  const sheet = $derived(slotId ? ownViews.get(slotId, 'sheet') : null);
  const hasGuild = $derived(Boolean(slotId && ownViews.get(slotId, 'sheet')?.expeditions));
  const windows = $derived(
    CHARACTER_WINDOWS.filter(({ needsGuild }) => !needsGuild || hasGuild),
  );
  const isStatic = $derived(workspace.hasStaticLayout(character.id));
  const isDispatching = $derived(dispatchLoot.openCharacterId === character.id);
  /** Kept by main until the player closes it: it is there again on the way back. */
  const isDepotOpen = $derived(Boolean(sheet?.depot));
  const isImbuing = $derived(imbuingWindows.isOpen(character.id));
  const openWindows = $derived(
    windows.filter(({ id }) => characterWindows.isOpen(character.id, id)),
  );

  let isSettingUpLayout = $state(false);
  /** The grid's, for the layout saved at this width. */
  let gridWidthPx = $state(0);

  // Item tooltips compare with what this character wears.
  setWearer(() => ({
    level: character.level,
    vocation: character.vocation,
    skills: sheet?.attributes?.skills ?? [],
    equipment: sheet?.inventory?.equipment ?? {},
  }));

  onMount(() => {
    if (slotId) ownViews.load(slotId, 'sheet');

    const characterId = character.id;

    // Left open on another screen, they would be there on the way back. Back brings the shrine's
    // window back by itself.
    return () => {
      dispatchLoot.close();
      imbuingWindows.hide(characterId);
    };
  });
</script>

<!-- Nothing behind an open window of ours takes a click or the keyboard. -->
<div class="contents" inert={isDispatching || isDepotOpen || isImbuing || isSettingUpLayout}>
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
    <button
      type="button"
      class="ml-auto grid size-8 place-items-center rounded-md border border-line text-ink-muted hover:border-focus hover:text-ink"
      title="Layout settings"
      aria-label="Layout settings"
      onclick={() => (isSettingUpLayout = true)}
    >
      <Settings size={14} aria-hidden="true" />
    </button>
  </fieldset>

  {#if isStatic}
    <StaticWindows {character} {hasGuild} />
  {:else}
    <CharacterGrid {character} windows={openWindows} bind:widthPx={gridWidthPx} />
  {/if}
  {#if openWindows.length === 0 && !isStatic}
    <p class="text-ink-muted">Every window is closed: the buttons above open them.</p>
  {/if}
</div>

{#if isSettingUpLayout}
  <LayoutSettingsDialog
    characterName={character.name}
    columns={countColumns(gridWidthPx)}
    onClose={() => (isSettingUpLayout = false)}
  />
{/if}
{#if slotId && sheet && isDispatching}
  <DispatchDialog {slotId} {sheet} />
{/if}
{#if slotId && sheet && isDepotOpen}
  <DepotDialog {slotId} {sheet} />
{/if}
{#if slotId && sheet && isImbuing}
  <ImbuingDialog characterId={character.id} {slotId} {sheet} />
{/if}
