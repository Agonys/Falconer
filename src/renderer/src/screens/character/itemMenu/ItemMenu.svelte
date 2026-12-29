<script lang="ts">
  import DestinationButtons from '@renderer/components/DestinationButtons.svelte';
  import type { ItemContainers } from '@renderer/screens/character/ItemContainers';
  import { describeDrop } from '@renderer/screens/character/itemDrag/describeDrop';
  import { SKILL_LOOKS } from '@renderer/screens/character/skillLooks';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';
  import type { ItemAction, ItemTarget } from '@shared/views/ItemClick';
  import { untrack } from 'svelte';
  import AnalyzerValue from './AnalyzerValue.svelte';
  import ChoiceButtons from './ChoiceButtons.svelte';
  import DestroyItem from './DestroyItem.svelte';
  import { describeItemMenu } from './describeItemMenu';
  import { placeMenu } from './placeMenu';
  import SwitchRow from './SwitchRow.svelte';
  import { sendItemClick } from './sendItemClick';

  interface Props {
    slotId: string;
    inventory: ItemContainers;
    dispatch: CharacterSheet['dispatch'];
    item: SheetItem;
    target: ItemTarget;
    /** Where it was asked for, in the window. */
    point: { x: number; y: number };
    /** "Store" or "Withdraw"; only offered with the depot open. */
    onTransfer: (target: ItemTarget, item: SheetItem) => void;
    onClose: () => void;
  }

  let { slotId, inventory, dispatch, item, target, point, onTransfer, onClose }: Props = $props();

  const LOOT_DESTINATIONS = [
    { id: 'backpack', label: 'Backpack', hint: 'Hunts put it in the backpack' },
    { id: 'satchel', label: 'Satchel', hint: 'Hunts put it in the satchel' },
  ] as const;

  const character = $derived(workspace.inGame[slotId]);
  const offer = $derived(
    describeItemMenu(inventory, item, target.place, character?.isInTown ?? false),
  );
  const isMarked = $derived(dispatch.markedItemIds?.includes(item.kindId) ?? false);
  const marked = $derived(isMarked ? (dispatch.routes[item.kindId] ?? 'sell') : null);

  function whyNotDispatch(destination: DispatchDestination): string | null {
    if (dispatch.markedItemIds === null) return "The game hasn't said what's marked yet";
    if (destination === 'sell' && item.npcValue === undefined) return 'The shop does not buy this';
    if (destination === 'guild' && !dispatch.guildItemIds.includes(item.kindId))
      return 'The guild bank takes creature products only';

    return null;
  }

  /** Every choice that does something closes the menu. */
  function act(action: ItemAction): void {
    sendItemClick({ slotId, target: $state.snapshot(target), action });
    onClose();
  }

  function takeLoot(isTaken: boolean): void {
    dispatchLoot.take(slotId, [item.kindId], isTaken);
    onClose();
  }

  function markDispatch(destination: DispatchDestination | null): void {
    dispatchLoot.mark(slotId, item.kindId, destination);
    onClose();
  }

  /** With the depot open `equip-item` moves an item across, so the game puts it on by a move. */
  function equip(): void {
    const { slot } = item;
    if (!inventory.depot || target.place.container === 'equipment' || !slot) {
      act({ type: 'equip' });
      return;
    }

    const drop = describeDrop(inventory, target, { container: 'equipment', slot });
    if (drop) act({ type: 'move', ...drop.move });
    else onClose();
  }

  function trainedSkill(skill: string): string {
    return SKILL_LOOKS[skill as keyof typeof SKILL_LOOKS]?.label ?? skill;
  }

  /** Opens the shrine on the item's first empty slot, or its first one. */
  function imbue(): void {
    const characterId = workspace.slots.find((slot) => slot.id === slotId)?.character?.id;
    const taken = item.imbuements?.filter((entry) => entry.remainingMs > 0) ?? [];
    const free = Array.from({ length: item.stats.imbuementSlots }, (_, index) => index).find(
      (index) => !taken.some((entry) => entry.slot === index),
    );
    if (characterId && item.uid !== undefined) {
      imbuingWindows.open(characterId, slotId, { uid: item.uid, slot: free ?? 0 });
    }
    onClose();
  }

  function transfer(): void {
    onTransfer($state.snapshot(target), item);
    onClose();
  }

  let menu = $state<HTMLDivElement>();
  let width = $state(0);
  let height = $state(0);
  let bounds = $state({ top: 0, left: 0, right: 0, bottom: 0 });
  const place = $derived(placeMenu(point, { width, height }, bounds));

  /** What had the focus: the item. */
  let cell: Element | null = null;

  /** In the top layer, so no window or pane clips it; within the pane, whose neighbours may be
      game views, drawn over the page. */
  function show(backdrop: HTMLDivElement): void {
    untrack(() => open(backdrop));
  }

  function open(backdrop: HTMLDivElement): void {
    const pane = backdrop.closest('[data-screen-scroll]') ?? document.documentElement;
    bounds = pane.getBoundingClientRect();
    backdrop.showPopover();
    // Known before it is first drawn: it doesn't show at one place and jump to another.
    width = menu?.offsetWidth ?? 0;
    height = menu?.offsetHeight ?? 0;
    cell = document.activeElement;
    menu?.focus({ preventScroll: true });
  }

  function closeByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;

    onClose();
    // The keyboard goes on from the item.
    if (cell instanceof HTMLElement) cell.focus({ preventScroll: true });
  }

  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }

  /** A press that starts in the menu (selecting the price typed) and ends outside isn't a close. */
  let pressStartedOnBackdrop = false;

  function press(event: PointerEvent): void {
    pressStartedOnBackdrop = isOnBackdrop(event);
    // Gone before the right click is worked out: it can open another item's menu.
    if (pressStartedOnBackdrop && event.button === 2) onClose();
  }

  const ROW_CLASSES = 'flex items-center justify-between gap-2';
</script>

<!-- A press on a game view beside this pane isn't seen here: the window loses the focus. -->
<svelte:window
  onkeydown={closeByKey}
  onblur={onClose}
  onresize={onClose}
/>

<!-- Covers the window: the click that closes the menu presses nothing else. -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut: Escape is the keyboard's way to close. -->
<div
  {@attach show}
  popover="manual"
  role="presentation"
  class="fixed inset-0 m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 text-xs text-ink [-webkit-app-region:no-drag]"
  onpointerdown={press}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) onClose();
  }}
  oncontextmenu={(event) => event.preventDefault()}
>
  <div
    bind:this={menu}
    bind:offsetWidth={width}
    bind:offsetHeight={height}
    role="dialog"
    aria-label={item.stats.name}
    tabindex="-1"
    class="absolute flex w-66 max-w-full flex-col gap-1.5 overflow-auto rounded-lg border border-line-strong bg-surface-raised p-2.5 shadow-lg outline-none"
    style:top="{place.top}px"
    style:left="{place.left}px"
    style:max-height="{bounds.bottom - bounds.top}px"
  >
    <h5 class="text-sm font-semibold wrap-break-word first-letter:uppercase">{item.stats.name}</h5>

    {#if offer.transferLabel}
      <button
        type="button"
        class="min-h-7 rounded border border-line-strong px-2 hover:border-focus"
        onclick={transfer}
      >
        {offer.transferLabel}
      </button>
    {/if}
    {#if offer.equipLabel}
      <button
        type="button"
        class="min-h-7 rounded border border-line-strong px-2 hover:border-focus"
        onclick={equip}
      >
        {offer.equipLabel}
      </button>
    {/if}
    {#if offer.canImbue}
      <button
        type="button"
        class="min-h-7 rounded border border-line-strong px-2 hover:border-focus"
        onclick={imbue}
      >
        Imbue
      </button>
    {/if}
    {#if offer.use}
      <button
        type="button"
        class="min-h-7 rounded border border-gold/60 px-2 text-gold hover:border-gold disabled:border-line disabled:text-ink-muted"
        disabled={offer.use.blocked !== null}
        onclick={() => act({ type: 'use' })}
      >
        Use: train {trainedSkill(offer.use.skill)}
      </button>
      {#if offer.use.blocked}
        <p class="text-[11px] text-ink-muted">{offer.use.blocked}</p>
      {:else if character?.training}
        <p class="text-[11px] text-ink-muted">Replaces the training running now</p>
      {/if}
    {/if}
    {#if offer.canLock}
      <SwitchRow
        label="Lock sell"
        hint="This one is never sold"
        isOn={item.isSellLocked === true}
        onSwitch={(isLocked) => act({ type: 'lock-sell', isLocked })}
      />
    {/if}

    <section
      class="flex flex-col gap-1.5 border-t border-line pt-1.5"
      aria-label="Every item of this kind"
    >
      <p class="text-[11px] text-ink-muted">Every item of this kind</p>
      {#if !offer.isCoin}
        <SwitchRow
          label="Auto loot"
          hint={dispatch.disabledLootIds
            ? 'Picked up while hunting'
            : "The game hasn't said what's picked up yet"}
          isOn={dispatch.disabledLootIds !== null &&
            !dispatch.disabledLootIds.includes(item.kindId)}
          isDisabled={dispatch.disabledLootIds === null}
          onSwitch={takeLoot}
        />
        <div class={ROW_CLASSES}>
          Loot goes to
          <ChoiceButtons
            label="Loot goes to"
            choices={LOOT_DESTINATIONS}
            active={item.lootDestination ?? 'backpack'}
            onChoose={(destination) => act({ type: 'loot-destination', destination })}
          />
        </div>
        <div class={ROW_CLASSES}>
          Dispatch to
          <DestinationButtons
            active={marked}
            whyNot={whyNotDispatch}
            onChoose={markDispatch}
          />
        </div>
      {/if}
      <AnalyzerValue itemName={item.stats.name} choice={item.analyzerValue} onAction={act} />
    </section>

    {#if target.place.container !== 'depot'}
      <section class="flex flex-col gap-1 border-t border-line pt-1.5" aria-label="Destroy">
        <DestroyItem {item} wholeKind={offer.wholeKind} onAction={act} />
      </section>
    {/if}
  </div>
</div>
