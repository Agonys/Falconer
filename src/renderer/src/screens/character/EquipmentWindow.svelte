<script lang="ts">
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemPlace, ItemTarget } from '@shared/views/ItemClick';
  import DispatchButton from './DispatchButton.svelte';
  import ItemCell from './ItemCell.svelte';
  import { findTarget } from './itemMenu/describeItemMenu';
  import ItemMenu from './itemMenu/ItemMenu.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const sheet = $derived(slotId ? characterSheets.get(slotId) : null);
  const inventory = $derived(sheet?.inventory ?? null);
  /** Hundredths of an oz; null until said. */
  const freeCapacity = $derived(
    slotId ? (workspace.inGame[slotId]?.stats?.freeCapacity ?? null) : null,
  );

  /** Of the whole capacity, as the Insight overview shows it; null until both are said. */
  const usedPercent = $derived.by(() => {
    const capacity = slotId ? workspace.inGame[slotId]?.stats?.capacity : null;
    if (!capacity || freeCapacity === null) return null;

    return Math.min(100, Math.max(0, (1 - freeCapacity / capacity) * 100));
  });

  const isSideBySide = $derived(workspace.isEquipmentSideBySide);

  /** The equipment as the game lays it out: three columns, the middle one higher. */
  const GEAR_COLUMNS = [
    { slots: ['amulet', 'weapon', 'ring'], offset: 'pt-5' },
    { slots: ['helmet', 'armor', 'legs', 'boots'], offset: '' },
    { slots: ['backpack', 'shield', 'ammo'], offset: 'pt-5' },
  ];

  const bags = $derived(
    inventory
      ? [
          { title: 'Satchel', container: 'satchel' as const, items: inventory.satchel },
          { title: 'Backpack', container: 'backpack' as const, items: inventory.backpack },
        ]
      : [],
  );

  let menu = $state<{ target: ItemTarget; point: { x: number; y: number } } | null>(null);
  const menuItem = $derived(menu && inventory ? findTarget(inventory, menu.target) : null);

  // Closed for good once the item isn't there: back at its place, it must not open by itself.
  $effect(() => {
    if (menu && !menuItem) menu = null;
  });

  function openMenu(place: ItemPlace, item: SheetItem, point: { x: number; y: number }): void {
    if (item.uid !== undefined) menu = { target: { place, uid: item.uid }, point };
  }
</script>

{#if inventory}
  <div class={['flex', isSideBySide ? 'items-start gap-4.5' : 'flex-col gap-3']}>
    <div class="flex flex-none flex-col items-center gap-1">
      <fieldset class="flex min-w-0 items-start gap-1" aria-label="Equipment">
        {#each GEAR_COLUMNS as { slots, offset } (slots[0])}
          <div class="flex flex-col gap-1 {offset}">
            {#each slots as slot (slot)}
              <ItemCell
                item={inventory.equipment[slot] ?? null}
                emptyLabel={slot}
                onMenu={(item, point) => openMenu({ container: 'equipment', slot }, item, point)}
              />
            {/each}
          </div>
        {/each}
      </fieldset>
      {#if freeCapacity !== null}
        <p class="text-xs text-ink-muted">
          Capacity <span class="font-mono">{(freeCapacity / 100).toFixed(2)} oz</span>
        </p>
      {/if}
      {#if usedPercent !== null}
        <!-- The number above says what's left. -->
        <div class="h-1.5 w-32 overflow-hidden rounded-sm bg-surface-raised" aria-hidden="true">
          <div class="h-full bg-capacity" style:width="{usedPercent}%"></div>
        </div>
      {/if}
    </div>

    <!-- As many 40px cells in a row as the window has room for. -->
    <div class={['flex flex-col gap-2', isSideBySide ? 'min-w-0 flex-1' : 'w-full']}>
      {#if sheet}
        <div><DispatchButton characterId={character.id} view={sheet.dispatch} /></div>
      {/if}
      {#each bags as { title, container, items } (title)}
        <fieldset class="flex min-w-0 flex-col gap-1" aria-label={title}>
          <h5 class="text-xs font-semibold">{title}</h5>
          <div class="grid grid-cols-[repeat(auto-fill,2.5rem)] gap-1">
            <!-- A slot is its place: the cells are keyed by it. -->
            {#each items as item, index (index)}
              <ItemCell
                {item}
                onMenu={(clicked, point) => openMenu({ container, index }, clicked, point)}
              />
            {/each}
          </div>
        </fieldset>
      {/each}
    </div>
  </div>

  {#if slotId && sheet && menu && menuItem}
    <!-- Another item's menu starts anew: nothing asked or typed for the last one stays. -->
    {#key menu}
      <ItemMenu
        {slotId}
        {inventory}
        dispatch={sheet.dispatch}
        item={menuItem}
        target={menu.target}
        point={menu.point}
        onClose={() => (menu = null)}
      />
    {/key}
  {/if}
{:else}
  <p class="text-xs text-ink-muted">The game hasn't said what's carried yet.</p>
{/if}
