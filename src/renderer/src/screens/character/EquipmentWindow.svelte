<script lang="ts">
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import type { SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemMove, ItemPlace, ItemTarget } from '@shared/views/ItemClick';
  import DispatchButton from './DispatchButton.svelte';
  import { holdCursor, releaseCursor } from './heldCursor';
  import ItemCell from './ItemCell.svelte';
  import { writePlace } from './itemDrag/cellPlace';
  import DraggedItem from './itemDrag/DraggedItem.svelte';
  import { describeDrop } from './itemDrag/describeDrop';
  import { ItemDrag } from './itemDrag/ItemDrag.svelte';
  import MoveAmount from './itemDrag/MoveAmount.svelte';
  import { findTarget } from './itemMenu/describeItemMenu';
  import ItemMenu from './itemMenu/ItemMenu.svelte';
  import { sendItemClick } from './itemMenu/sendItemClick';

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

  const drag = new ItemDrag();
  /** The item held; it stays that very one, whatever comes to its place meanwhile. */
  let held = $state.raw<{ target: ItemTarget; item: SheetItem } | null>(null);
  const isHolding = $derived(drag.from !== null && held !== null);
  const drop = $derived(
    inventory && held && drag.from && drag.over
      ? describeDrop(inventory, held.target, drag.over)
      : null,
  );
  /** A stack dropped, until the player says how many of it go. */
  let asked = $state.raw<{ target: ItemTarget; to: ItemPlace } | null>(null);
  const askedItem = $derived(asked && inventory ? findTarget(inventory, asked.target) : null);
  /** Both places as they are now; null: it can't be done any more. */
  const askedDrop = $derived(
    asked && inventory ? describeDrop(inventory, asked.target, asked.to) : null,
  );

  // Closed for good, as the menu.
  $effect(() => {
    if (asked && !askedDrop) asked = null;
  });

  $effect(() => {
    if (!isHolding) return;

    holdCursor('grabbing');

    return releaseCursor;
  });

  function take(place: ItemPlace): boolean {
    const item =
      place.container === 'equipment'
        ? inventory?.equipment[place.slot]
        : inventory?.[place.container][place.index];
    if (item?.uid === undefined) return false;

    held = { target: { place, uid: item.uid }, item };

    return true;
  }

  function send(target: ItemTarget, move: ItemMove): void {
    if (slotId) sendItemClick({ slotId, target, action: { type: 'move', ...move } });
  }

  /** Sends one message, or asks how many first. */
  function letGo(event: PointerEvent & { currentTarget: HTMLElement }): void {
    const place = drag.release(event);
    if (!place || !held || !inventory) return;

    const { target } = held;
    const dropped = describeDrop(inventory, target, place);
    if (!dropped) return;

    if (dropped.isDivisible && !event.ctrlKey) {
      asked = { target, to: place };
    } else {
      send(target, dropped.move);
    }
  }

  function moveAsked(count: number): void {
    if (asked && askedDrop) send(asked.target, { ...askedDrop.move, count });
    asked = null;
  }

  /** A right click while an item is held lets it go where it was, and opens no menu. */
  function stopByMenu(event: MouseEvent): void {
    if (isHolding) {
      event.preventDefault();
      event.stopPropagation();
    }
    drag.cancel();
  }

  function markCell(place: ItemPlace): { 'data-item-place': string; class: string } {
    const key = writePlace(place);
    const isTarget = drop !== null && drag.over !== null && writePlace(drag.over) === key;
    const isSource = isHolding && drag.from !== null && writePlace(drag.from) === key;

    return {
      'data-item-place': key,
      class: [
        'size-10 rounded-sm',
        isTarget && 'outline-2 outline-focus',
        isSource && 'opacity-40',
      ]
        .filter(Boolean)
        .join(' '),
    };
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape') drag.cancel();
  }}
  onblur={() => drag.cancel()}
/>

{#if inventory}
  <!-- biome-ignore lint/a11y/noStaticElementInteractions: Dragging is the mouse's way; the item's menu has equip and de-equip for the keyboard. -->
  <div
    role="presentation"
    class={['flex', isSideBySide ? 'items-start gap-4.5' : 'flex-col gap-3']}
    onpointerdown={(event) => drag.press(event)}
    onpointermove={(event) => drag.move(event, take)}
    onpointerup={letGo}
    onpointercancel={() => drag.cancel()}
    onlostpointercapture={() => drag.cancel()}
    ondragstart={(event) => event.preventDefault()}
    oncontextmenucapture={stopByMenu}
  >
    <div class="flex flex-none flex-col items-center gap-1">
      <fieldset class="flex min-w-0 items-start gap-1" aria-label="Equipment">
        {#each GEAR_COLUMNS as { slots, offset } (slots[0])}
          <div class="flex flex-col gap-1 {offset}">
            {#each slots as slot (slot)}
              <div {...markCell({ container: 'equipment', slot })}>
                <ItemCell
                  item={inventory.equipment[slot] ?? null}
                  emptyLabel={slot}
                  onMenu={(item, point) => openMenu({ container: 'equipment', slot }, item, point)}
                />
              </div>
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
              <div {...markCell({ container, index })}>
                <ItemCell
                  {item}
                  onMenu={(clicked, point) => openMenu({ container, index }, clicked, point)}
                />
              </div>
            {/each}
          </div>
        </fieldset>
      {/each}
    </div>
  </div>

  {#if isHolding && held}
    <DraggedItem item={held.item} point={drag.point} />
  {/if}
  {#if askedItem && askedDrop}
    <MoveAmount
      item={askedItem}
      onMove={moveAsked}
      onClose={() => (asked = null)}
    />
  {/if}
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
