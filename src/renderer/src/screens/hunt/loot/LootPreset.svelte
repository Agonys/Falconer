<script lang="ts">
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { lootSetups } from '@renderer/stores/lootSetups.svelte';
  import { buildLootPresetRows, type LootPresetRow as Row } from '@shared/dispatchLoot/buildLootPresetRows';
  import { findBulkChoices } from '@shared/dispatchLoot/findBulkChoices';
  import { findMaterial } from '@shared/views/findMaterial';
  import type { HuntLoot, HuntSummary } from '@shared/views/HuntSummary';
  import LootBulkButtons from './LootBulkButtons.svelte';
  import LootCodeButtons from './LootCodeButtons.svelte';
  import LootImportPanel from './LootImportPanel.svelte';
  import LootPresetRow from './LootPresetRow.svelte';
  import { RARITY_ORDER } from './rarityOrder';

  interface Props {
    slotId: string;
    hunt: HuntSummary;
    loot: HuntLoot[];
    /** The rows listed, and what the bulk buttons act on; absent: all. */
    shows?: (row: Row) => boolean;
    /** A line under an item's name, and more of it on hover. */
    noteOf?: (itemId: number) => { text: string; title: string } | null;
    /** The rows of items not picked up are faded. */
    dimsUntaken?: boolean;
  }

  let { slotId, hunt, loot, shows, noteOf, dimsUntaken = false }: Props = $props();

  const setup = $derived(lootSetups.get(slotId));
  const preset = $derived(setup?.preset ?? null);
  const sorted = $derived(
    loot.toSorted((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)),
  );
  const rows = $derived(buildLootPresetRows(sorted, preset, cyclopedia.values.npc));
  const shown = $derived(shows ? rows.filter(shows) : rows);
  const bulk = $derived(findBulkChoices(shown));
  const isUnknown = $derived(!preset?.disabledLootIds || !preset.markedItemIds);

  const markable = $derived(rows.filter((row) => !row.isCoin));
  let isImportOpen = $state(false);

  function huntName(huntId: string): string {
    return lootSetups.huntsOf(slotId)?.find(({ id }) => id === huntId)?.name ?? huntId;
  }

  // For a window that loaded again: nothing is asked of the game.
  $effect(() => {
    if (!lootSetups.get(slotId)) lootSetups.load(slotId);
  });
</script>

{#if rows.length === 0}
  <p class="text-xs text-ink-muted">The game lists no loot here.</p>
{:else}
  <p class="text-xs text-ink-muted">
    Tick what is picked up while hunting. Sell, Depot or Guild says where the loot dispatch takes
    it; none pressed, it isn't dispatched.
  </p>
  {#if isUnknown}
    <p class="text-xs text-ink-muted" role="status">
      The game hasn't said your loot choices yet: they need the character in the game.
    </p>
  {/if}
  <div class="flex flex-wrap items-center gap-1">
    <LootBulkButtons
      {bulk}
      onTake={(isTaken) => dispatchLoot.take(slotId, bulk.takeIds, isTaken)}
      onMark={(destination) =>
        dispatchLoot.markAll(slotId, bulk.markIds[destination], destination, markable.length)}
    />
    <LootCodeButtons
      {hunt}
      rows={markable}
      isKnown={!isUnknown}
      {isImportOpen}
      onToggleImport={() => (isImportOpen = !isImportOpen)}
    />
  </div>
  {#if isImportOpen}
    <LootImportPanel
      huntId={hunt.id}
      {huntName}
      rows={markable}
      onImport={(entries) => dispatchLoot.importCode(slotId, entries, markable.length)}
      onClose={() => (isImportOpen = false)}
    />
  {/if}
  <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-1">
    {#each shown as row (row.itemId)}
      <LootPresetRow
        {row}
        material={setup ? findMaterial(row.itemId, setup) : undefined}
        note={noteOf?.(row.itemId)}
        isDimmed={dimsUntaken && !row.isCoin && row.isTaken === false}
        onTake={(isTaken) => dispatchLoot.take(slotId, [row.itemId], isTaken)}
        onMark={(destination) => dispatchLoot.mark(slotId, row.itemId, destination)}
      />
    {/each}
  </ul>
  {#if shown.length === 0}
    <p class="text-xs text-ink-muted">No item here matches the filter.</p>
  {/if}
{/if}
