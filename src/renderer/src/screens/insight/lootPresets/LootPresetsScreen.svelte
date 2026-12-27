<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import { huntFavoriteClicks } from '@renderer/clicks/huntFavoriteClicks';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import DepotCategories from '@renderer/screens/character/depot/DepotCategories.svelte';
  import LootPreset from '@renderer/screens/hunt/loot/LootPreset.svelte';
  import { RARITY_ORDER } from '@renderer/screens/hunt/loot/rarityOrder';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { lootSetups } from '@renderer/stores/lootSetups.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import { onMount } from 'svelte';
  import CopyToBar from './CopyToBar.svelte';
  import HuntPicker from './HuntPicker.svelte';
  import ItemSearchResults from './ItemSearchResults.svelte';
  import { indexDrops } from './indexDrops';
  import { IMBUEMENT_FILTER, matchesLootFilter } from './matchesLootFilter';
  import { orderHunts } from './orderHunts';
  import { withoutCoins } from './withoutCoins';

  const characters = $derived(
    workspace.slots.flatMap(({ id, character }) =>
      character ? [{ slotId: id, name: character.name }] : [],
    ),
  );

  let chosenSlotId = $state<string | null>(null);
  let chosenHuntId = $state<string | null>(null);
  let filter = $state<string | null>(null);
  let itemQuery = $state('');

  // The one chosen, else the focused one, else the first the game has said something of.
  const source = $derived(
    characters.find(({ slotId }) => slotId === chosenSlotId) ??
      characters.find(
        ({ slotId }) => slotId === workspace.focusedSlot.id && lootSetups.get(slotId),
      ) ??
      characters.find(({ slotId }) => lootSetups.get(slotId)) ??
      characters[0],
  );
  const setup = $derived(source ? lootSetups.get(source.slotId) : null);
  const favoriteIds = $derived(setup?.favoriteHuntIds ?? []);
  // In the game's own order: easier hunts first.
  const catalog = $derived(withoutCoins((source && lootSetups.huntsOf(source.slotId)) ?? []));
  const hunts = $derived(
    orderHunts(
      catalog,
      setup?.huntId ?? null,
      favoriteIds,
    ),
  );
  const hunt = $derived(hunts.find(({ id }) => id === chosenHuntId) ?? hunts[0]);
  // Every difficulty's items: the catalog's list for the hunt has them all.
  const loot = $derived(hunt?.loot ?? []);
  const drops = $derived(indexDrops(catalog));
  const found = $derived.by(() => {
    const needle = itemQuery.trim().toLowerCase();
    if (!needle) return null;

    return [...drops.values()]
      .filter(({ name }) => name.toLowerCase().includes(needle))
      .sort(
        (first, second) =>
          RARITY_ORDER.indexOf(first.rarity) - RARITY_ORDER.indexOf(second.rarity) ||
          first.name.localeCompare(second.name),
      );
  });

  // One per row of the preset: an item listed twice is one.
  function itemCountOf(listed: HuntSummary): number {
    return new Set(listed.loot.map(({ itemId }) => itemId)).size;
  }

  function matchesFilter(itemId: number): boolean {
    return matchesLootFilter(itemId, filter, {
      slot: cyclopedia.all?.items[itemId]?.slot,
      creatureProductIds: setup?.creatureProductIds ?? [],
      imbuementMaterialIds: setup?.imbuementMaterialIds ?? [],
    });
  }

  function noteOf(itemId: number): { text: string; title: string } | null {
    const others = drops.get(itemId)?.hunts.filter(({ id }) => id !== hunt?.id) ?? [];
    if (others.length === 0) return null;

    return {
      text: `Also in ${others.length} other ${others.length === 1 ? 'hunt' : 'hunts'}`,
      title: `The setting is the item's, so it applies there too:\n${others.map(({ name }) => name).join('\n')}`,
    };
  }

  // The list reorders: the hunt on show stays, though it was only shown for being first.
  function toggleFavorite(slotId: string, huntId: string, isFavorite: boolean): void {
    chosenHuntId = hunt?.id ?? null;
    huntFavoriteClicks.set(slotId, huntId, isFavorite);
  }

  // The prices and the items' slots; the game is asked at most once, on the click that got here.
  function askForItems(slotId: string): void {
    cyclopedia.request(slotId);
  }

  function chooseSource(slotId: string): void {
    chosenSlotId = slotId;
    askForItems(slotId);
  }

  function chooseHunt(huntId: string): void {
    chosenHuntId = huntId;
    itemQuery = '';
    if (source) askForItems(source.slotId);
  }

  onMount(() => {
    // For a window that loaded again: nothing is asked of the game.
    for (const { slotId } of characters) {
      if (!lootSetups.get(slotId)) lootSetups.load(slotId);
    }
    if (source) askForItems(source.slotId);
  });
</script>

{#if !source}
  <p class="text-sm text-ink-muted">No character is open.</p>
{:else}
  <div class="flex flex-wrap items-center gap-2">
    <fieldset class="flex flex-wrap gap-1" aria-label="Character">
      {#each characters as { slotId, name } (slotId)}
        <button
          type="button"
          class={[
            'rounded-md border px-3 py-1 text-sm',
            slotId === source.slotId
              ? 'border-focus bg-surface-raised'
              : 'border-line text-ink-muted hover:border-focus',
          ]}
          aria-pressed={slotId === source.slotId}
          onclick={() => chooseSource(slotId)}
        >
          {name}
        </button>
      {/each}
    </fieldset>
    <SearchField
      class="ml-auto min-w-48"
      inputClass="rounded-md border border-line-strong bg-surface-sunken px-2 py-1 text-sm"
      placeholder="Search any hunt's items"
      aria-label="Search any hunt's items"
      bind:value={itemQuery}
    />
  </div>

  {#if !hunt}
    <p class="text-sm text-ink-muted" role="status">
      Nothing from the game yet: {source.name} has to be in the game.
    </p>
  {:else}
    <div class="flex min-h-0 flex-1 gap-3 @max-[760px]:flex-col">
      <HuntPicker
        {hunts}
        chosenId={hunt.id}
        currentId={setup?.huntId ?? null}
        {favoriteIds}
        {itemCountOf}
        onChoose={chooseHunt}
        onToggleFavorite={setup?.favoriteHuntIds
          ? (huntId, isFavorite) => toggleFavorite(source.slotId, huntId, isFavorite)
          : null}
      />
      <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-auto">
        {#if found}
          <ItemSearchResults items={found} materials={setup} onChoose={chooseHunt} />
        {:else}
          <h3 class="text-base font-bold">{hunt.name}</h3>
          <CopyToBar
            sourceSlotId={source.slotId}
            targets={characters.filter(({ slotId }) => slotId !== source.slotId)}
            {loot}
          />
          <div class="flex flex-wrap items-center gap-1">
            <DepotCategories active={filter} onChoose={(category) => (filter = category)} />
            <button
              type="button"
              class={[
                'flex h-8 items-center gap-1 rounded-md border px-2 text-xs',
                filter === IMBUEMENT_FILTER
                  ? 'border-focus bg-surface-raised'
                  : 'border-line hover:border-focus',
              ]}
              aria-pressed={filter === IMBUEMENT_FILTER}
              onclick={() => (filter = IMBUEMENT_FILTER)}
            >
              <GameIcon src={itemIconUrl(setup?.imbuementMaterialIds[0] ?? 0)} fallback={Gem} size={24} />
              Imbuement materials
            </button>
          </div>
          {#key `${source.slotId} ${hunt.id}`}
            <LootPreset
              slotId={source.slotId}
              {hunt}
              {loot}
              shows={(row) => matchesFilter(row.itemId)}
              {noteOf}
              dimsUntaken
            />
          {/key}
        {/if}
      </div>
    </div>
  {/if}
{/if}
