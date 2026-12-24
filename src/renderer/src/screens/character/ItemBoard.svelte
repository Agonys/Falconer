<script lang="ts">
  import type { CharacterSheet, SheetChestPile, SheetItem } from '@shared/views/CharacterSheet';
  import type { ItemMove, ItemPlace, ItemTarget } from '@shared/views/ItemClick';
  import type { Snippet } from 'svelte';
  import type { ClassValue } from 'svelte/elements';
  import { chooseClickAction } from './chooseClickAction';
  import {
    type BoardTarget,
    type ChestMove,
    describeChestMove,
    isChestTarget,
  } from './depot/describeChestMove';
  import { isAskedAmount } from './depot/isAskedAmount';
  import { holdCursor, releaseCursor } from './heldCursor';
  import type { ItemContainers } from './ItemContainers';
  import { type CellPlace, readPlace, writePlace } from './itemDrag/cellPlace';
  import DraggedItem from './itemDrag/DraggedItem.svelte';
  import { describeDrop } from './itemDrag/describeDrop';
  import { ItemDrag } from './itemDrag/ItemDrag.svelte';
  import MoveAmount from './itemDrag/MoveAmount.svelte';
  import { findTarget } from './itemMenu/describeItemMenu';
  import ItemMenu from './itemMenu/ItemMenu.svelte';
  import { sendItemClick } from './itemMenu/sendItemClick';

  export interface ItemCells {
    /** What a cell's box takes: its place, and how it shows while an item is held. */
    markCell: (place: CellPlace) => { 'data-item-place': string; class: string };
    openMenu: (place: ItemPlace, item: SheetItem, point: { x: number; y: number }) => void;
  }

  /** The account chest, while its cells are among these: a click moves in or out of it. */
  export interface BoardChest {
    piles: SheetChestPile[];
    isBusy: boolean;
    move: (move: ChestMove, count: number, stackCount: number) => void;
  }

  interface Props {
    slotId: string | undefined;
    dispatch: CharacterSheet['dispatch'] | undefined;
    containers: ItemContainers;
    chest?: BoardChest;
    class?: ClassValue;
    /** The cells: items are dragged between those inside, and have their menu. */
    children: Snippet<[ItemCells]>;
  }

  let { slotId, dispatch, containers, chest, class: classes, children }: Props = $props();

  let menu = $state<{ target: ItemTarget; point: { x: number; y: number } } | null>(null);
  const menuItem = $derived(menu && findTarget(containers, menu.target));

  // Closed for good once the item isn't there: back at its place, it must not open by itself.
  $effect(() => {
    if (menu && !menuItem) menu = null;
  });

  function openMenu(place: ItemPlace, item: SheetItem, point: { x: number; y: number }): void {
    if (item.uid !== undefined) menu = { target: { place, uid: item.uid }, point };
  }

  const drag = new ItemDrag();
  /** The item held; it stays that very one, whatever comes to its place meanwhile. */
  let held = $state.raw<{ target: BoardTarget; item: SheetItem } | null>(null);
  const isHolding = $derived(drag.from !== null && held !== null);
  const canDrop = $derived(
    held !== null &&
      drag.from !== null &&
      drag.over !== null &&
      (findChestMove(held.target, drag.over) !== null ||
        findDrop(held.target, drag.over) !== null),
  );
  /**
   * A stack to move, until the player says how many of it go; no `to`: a click, "Store" or
   * "Withdraw".
   */
  let asked = $state.raw<{ target: BoardTarget; to: CellPlace | null } | null>(null);
  const askedItem = $derived(asked && findBoardItem(asked.target));
  const askedChestMove = $derived(asked && findChestMove(asked.target, asked.to));
  /** Both places as they are now; null: not a drop, or one that can't be done any more. */
  const askedDrop = $derived(asked?.to ? findDrop(asked.target, asked.to) : null);

  // Closed for good, as the menu.
  $effect(() => {
    if (asked && (!askedItem || (asked.to && !askedDrop && !askedChestMove))) asked = null;
  });

  $effect(() => {
    if (!isHolding) return;

    holdCursor('grabbing');

    return releaseCursor;
  });

  function findBoardItem(target: BoardTarget): SheetItem | null {
    if (!isChestTarget(target)) return findTarget(containers, target);

    return chest?.piles.find(({ id }) => id === target.pileId)?.item ?? null;
  }

  /** null: the chest has nothing to do with it, or takes nothing now. */
  function findChestMove(target: BoardTarget, to: CellPlace | null): ChestMove | null {
    return chest && !chest.isBusy ? describeChestMove(target, to) : null;
  }

  /** A drop from one place of an item to another. */
  function findDrop(source: BoardTarget, to: CellPlace): ReturnType<typeof describeDrop> {
    if (isChestTarget(source) || to.container === 'chest') return null;

    return describeDrop(containers, source, to);
  }

  /** What lies at a place, and how it is named to be moved. */
  function targetAt(place: CellPlace): { target: BoardTarget; item: SheetItem } | null {
    if (place.container === 'chest') {
      const pile = chest?.piles[place.index];
      if (!pile) return null;

      const { container, index } = place;

      return { target: { place: { container, index }, pileId: pile.id }, item: pile.item };
    }

    const item = itemAt(place);

    return item?.uid === undefined ? null : { target: { place, uid: item.uid }, item };
  }

  function itemAt(place: ItemPlace): SheetItem | null {
    const item =
      place.container === 'equipment'
        ? containers.equipment[place.slot]
        : containers[place.container]?.[place.index];

    return item ?? null;
  }

  function take(place: CellPlace): boolean {
    held = targetAt(place);

    return held !== null;
  }

  function send(target: ItemTarget, move: ItemMove): void {
    if (slotId) sendItemClick({ slotId, target, action: { type: 'move', ...move } });
  }

  function sendTransfer(target: ItemTarget, count: number, stackCount: number): void {
    if (!slotId) return;

    sendItemClick({ slotId, target, action: { type: 'depot-transfer', count, stackCount } });
  }

  /** "Store" or "Withdraw": sends one message, or asks how many first. */
  function transfer(target: ItemTarget, item: SheetItem): void {
    if (item.isStackable && item.count > 1) {
      asked = { target, to: null };
    } else {
      sendTransfer(target, item.count, item.count);
    }
  }

  /** Sends one message, or asks how many first; Ctrl moves the whole stack without asking. */
  function moveByChest(
    target: BoardTarget,
    to: CellPlace | null,
    isWhole: boolean,
  ): void {
    const move = findChestMove(target, to);
    const item = findBoardItem(target);
    if (!move || !item) return;

    if (!isWhole && isAskedAmount(move, item)) asked = { target, to };
    else chest?.move(move, item.count, item.count);
  }

  /** The release that ends a drag isn't a click on an item. */
  let wasDragged = false;

  /**
   * As in the game: with the depot open a click moves the item across (into or out of the chest
   * on its tab), without it trains with a carried training weapon, or puts a carried one on. A
   * worn one stays.
   */
  function click(event: MouseEvent): void {
    const cell = (event.target as Element).closest<HTMLElement>('[data-item-place]');
    const place = readPlace(cell?.dataset.itemPlace);
    const at = place && targetAt(place);
    if (wasDragged || !at) return;
    if (chest) {
      moveByChest(at.target, null, event.ctrlKey);
      return;
    }

    const { target, item } = at;
    if (isChestTarget(target)) return;

    const action = chooseClickAction(item, target.place, containers.depot !== undefined);
    // Ctrl moves the whole stack without asking, as on a drop.
    if (action === 'transfer' && event.ctrlKey) sendTransfer(target, item.count, item.count);
    else if (action === 'transfer') transfer(target, item);
    else if (slotId && action) sendItemClick({ slotId, target, action: { type: action } });
  }

  /** Sends one message, or asks how many first. */
  function letGo(event: PointerEvent & { currentTarget: HTMLElement }): void {
    const place = drag.release(event);
    if (!place || !held) return;

    const { target } = held;
    if (findChestMove(target, place)) {
      moveByChest(target, place, event.ctrlKey);
      return;
    }

    const dropped = findDrop(target, place);
    if (!dropped || isChestTarget(target)) return;

    if (dropped.isDivisible && !event.ctrlKey) {
      asked = { target, to: place };
    } else {
      send(target, dropped.move);
    }
  }

  function moveAsked(count: number): void {
    if (askedChestMove && askedItem) chest?.move(askedChestMove, count, askedItem.count);
    else if (asked && !isChestTarget(asked.target)) {
      if (askedDrop) send(asked.target, { ...askedDrop.move, count });
      else if (!asked.to && askedItem) sendTransfer(asked.target, count, askedItem.count);
    }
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

  /** Escape lets go of a held item, and closes nothing under it. */
  function letGoByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !isHolding) return;

    event.stopPropagation();
    drag.cancel();
  }

  function markCell(place: CellPlace): { 'data-item-place': string; class: string } {
    const key = writePlace(place);
    const isTarget = canDrop && drag.over !== null && writePlace(drag.over) === key;
    const isSource = isHolding && drag.from !== null && writePlace(drag.from) === key;

    return {
      'data-item-place': key,
      class: [
        // The chest's panel keeps its own size.
        !(place.container === 'chest' && place.index < 0) && 'size-10 rounded-sm',
        isTarget && 'outline-2 outline-focus',
        isSource && 'opacity-40',
      ]
        .filter(Boolean)
        .join(' '),
    };
  }
</script>

<svelte:window onkeydowncapture={letGoByKey} onblur={() => drag.cancel()} />

<!-- biome-ignore lint/a11y/noStaticElementInteractions: The cells are buttons, whose clicks come here; the item's menu has the same moves as dragging. -->
<div
  role="presentation"
  class={classes}
  onpointerdown={(event) => {
    wasDragged = false;
    drag.press(event);
  }}
  onpointermove={(event) => {
    drag.move(event, take);
    wasDragged ||= drag.from !== null;
  }}
  onclick={click}
  onpointerup={letGo}
  onpointercancel={() => drag.cancel()}
  onlostpointercapture={() => drag.cancel()}
  ondragstart={(event) => event.preventDefault()}
  oncontextmenucapture={stopByMenu}
>
  {@render children({ markCell, openMenu })}
</div>

{#if isHolding && held}
  <DraggedItem item={held.item} point={drag.point} />
{/if}
{#if askedItem && asked && (askedDrop || askedChestMove || !asked.to)}
  <MoveAmount item={askedItem} onMove={moveAsked} onClose={() => (asked = null)} />
{/if}
{#if slotId && dispatch && menu && menuItem}
  <!-- Another item's menu starts anew: nothing asked or typed for the last one stays. -->
  {#key menu}
    <ItemMenu
      {slotId}
      inventory={containers}
      {dispatch}
      item={menuItem}
      target={menu.target}
      point={menu.point}
      onTransfer={transfer}
      onClose={() => (menu = null)}
    />
  {/key}
{/if}
