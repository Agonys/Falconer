<script lang="ts">
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { buildLootPresetRows } from '@shared/dispatchLoot/buildLootPresetRows';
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
  }

  let { slotId, hunt, loot }: Props = $props();

  const sheet = $derived(characterSheets.get(slotId));
  const preset = $derived(sheet?.dispatch ?? null);
  const sorted = $derived(
    loot.toSorted((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)),
  );
  const rows = $derived(buildLootPresetRows(sorted, preset, cyclopedia.values.npc));
  const bulk = $derived(findBulkChoices(rows));
  const isUnknown = $derived(!preset?.disabledLootIds || !preset.markedItemIds);

  const markable = $derived(rows.filter((row) => !row.isCoin));
  let isImportOpen = $state(false);

  function huntName(huntId: string): string {
    return huntLists.get(slotId)?.find(({ id }) => id === huntId)?.name ?? huntId;
  }

  // For a window that loaded again: nothing is asked of the game.
  $effect(() => {
    if (!characterSheets.get(slotId)) characterSheets.load(slotId);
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
        dispatchLoot.markAll(slotId, bulk.markIds[destination], destination, bulk.listedCount)}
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
    {#each rows as row (row.itemId)}
      <LootPresetRow
        {row}
        material={sheet ? findMaterial(row.itemId, sheet) : undefined}
        onTake={(isTaken) => dispatchLoot.take(slotId, [row.itemId], isTaken)}
        onMark={(destination) => dispatchLoot.mark(slotId, row.itemId, destination)}
      />
    {/each}
  </ul>
{/if}
