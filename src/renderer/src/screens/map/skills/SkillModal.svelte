<script lang="ts">
  import PaneWindow from '@renderer/screens/character/itemDrag/PaneWindow.svelte';
  import { actionBars } from '@renderer/stores/actionBars.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { savedActions } from '@renderer/stores/savedActions.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { isActionLocked } from '@shared/actionBar/isActionLocked';
  import type { ActionChange, ActionRule, CatalogAction } from '@shared/views/ActionBar';
  import { onMount, untrack } from 'svelte';
  import ActionSetBar from './ActionSetBar.svelte';
  import { getActionKind } from './allowedChecks';
  import { createRule, toPickedAction } from './createRule';
  import { getActionId, getActionName } from './describeRule';
  import { getActionIconUrl } from './getActionIconUrl';
  import { canApplySavedAction } from './listSavedActions';
  import { moveSlot } from './moveSlot';
  import SavedActionList from './SavedActionList.svelte';
  import SkillConfigurator from './SkillConfigurator.svelte';
  import SkillDock from './SkillDock.svelte';
  import SkillList from './SkillList.svelte';
  import { toAppliedChange } from './toAppliedChange';

  interface Props {
    slotId: string;
    characterName: string;
    /** The slot it opens on; else the first that holds an action. */
    initialSlot?: number | null;
    onClose: () => void;
  }

  let { slotId, characterName, initialSlot = null, onClose }: Props = $props();

  let chosen = $state<number | null>(untrack(() => initialSlot));
  /** An action picked from the list, not saved yet, and the slot it was picked for. */
  let picked = $state.raw<{ slot: number; action: CatalogAction } | null>(null);
  /** Slots dragged and not saved: how the bar was then, and where each rule went. */
  let moved = $state.raw<{
    setName: string;
    actionIds: (string | null)[];
    order: (number | null)[];
  } | null>(null);

  const bar = $derived(ownViews.get(slotId, 'actionBar'));
  const catalog = $derived(actionBars.catalog);
  const actionIds = $derived(
    bar?.slots.map((rule) => (rule ? getActionId(rule) : null)) ?? [],
  );
  /** The order while it still fits: the same set worn, holding the same actions. */
  const pending = $derived(
    moved &&
      bar &&
      moved.setName === bar.setName &&
      moved.actionIds.every((id, slot) => actionIds[slot] === id)
      ? moved
      : null,
  );
  const shownSlots = $derived.by(() => {
    if (!bar) return [];
    if (!pending) return bar.slots;

    return pending.order.map((from) => (from === null ? null : bar.slots[from]));
  });
  /** The slot clicked; else the first that holds an action. */
  const selected = $derived(
    chosen ?? Math.max(0, shownSlots.findIndex((rule) => rule !== null)),
  );
  const current = $derived(shownSlots[selected] ?? null);
  /** The list's action, when it isn't the one the slot holds already. */
  const draftAction = $derived(
    picked?.slot === selected && picked.action.id !== actionIds[selected] ? picked.action : null,
  );
  const rule = $derived<ActionRule | null>(
    draftAction && catalog ? createRule(draftAction, catalog) : current,
  );
  const listed = $derived(
    rule ? catalog?.actions.find(({ id }) => id === getActionId(rule)) : undefined,
  );
  const isLocked = $derived(Boolean(bar && listed && isActionLocked(listed, bar.player)));
  /** Why the order can't be saved; null when it can. */
  const orderProblem = $derived.by(() => {
    if (!bar?.setName) return "The game hasn't said which set is worn.";
    if (!bar.hasStance) return "The game hasn't sent the combat settings yet.";
    if (!catalog) return "The game's list couldn't be read.";

    // The server leaves what can't be used out of an imported set: saving would lose it.
    const isLosing = bar.slots.some((slotRule) => {
      if (!slotRule) return false;

      const action = catalog.actions.find(({ id }) => id === getActionId(slotRule));

      return !action || isActionLocked(action, bar.player);
    });

    return isLosing ? "The bar holds an action you can't use now: saving would drop it." : null;
  });

  onMount(() => {
    actionBars.load(slotId);
    savedActions.load();
  });

  function pressKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') onClose();
  }

  /**
   * Escape with the keyboard outside every window and screen: on a button that went away, the
   * top bar or the rail. Only for the window over the focused pane.
   */
  function pressKeyOutside(event: KeyboardEvent): void {
    const target = event.target as Element;
    if (target.closest('[popover], [data-screen-scroll]')) return;

    if (workspace.focusedSlotId === slotId) pressKey(event);
  }

  function move(from: number, to: number): void {
    if (!bar?.setName || bar.managed) return;

    const order = moveSlot(bar.slots, pending?.order ?? null, from, to);
    moved = order && { setName: bar.setName, actionIds: [...actionIds], order };
    picked = null;
    chosen = to;
  }

  /** One click in the editor: at most one message, for the slot shown. */
  function edit(change: ActionChange | null): void {
    actionBars.edit(slotId, { slot: selected, actionId: actionIds[selected] ?? null, change });
  }

  /** A saved action dropped or clicked: saved to the slot at once, as at most one message. */
  function applySaved(key: string, slot: number): void {
    if (!bar || bar.managed || pending || !catalog) return;

    const saved = savedActions.list.find((entry) => entry.key === key);
    if (!saved || !canApplySavedAction(saved, catalog.actions, bar.player)) return;

    chosen = slot;
    picked = null;
    const change = toAppliedChange(saved, catalog);
    actionBars.edit(slotId, { slot, actionId: actionIds[slot] ?? null, change });
  }

  /** One click, one message; the window then waits for the server's bar. */
  function saveOrder(): void {
    if (!pending) return;

    actionBars.saveOrder(slotId, pending);
    moved = null;
    chosen = null;
  }
</script>

<svelte:window onkeydown={pressKeyOutside} />

<PaneWindow label="Skills" sizeClass="h-[65%] min-h-[min(600px,100%)] w-[66rem]" {onClose} onKeydown={pressKey}>
  <div class="flex items-center justify-between gap-2">
    <h4 class="text-sm font-semibold">
      Skills · {characterName}
    </h4>
    <button
      type="button"
      data-autofocus
      class="min-h-7 rounded-md border border-line-strong px-2.5 hover:border-focus"
      onclick={onClose}
    >
      Close
    </button>
  </div>

  {#if !bar}
    <p class="text-ink-muted">The game hasn't sent the action bar yet.</p>
  {:else}
    {#if bar.sets}
      <ActionSetBar
        sets={bar.sets}
        hasActions={bar.slots.some((slotRule) => slotRule !== null)}
        isDisabled={bar.managed || pending !== null}
        onClick={(click) => {
          // A draft was made for the set that is left.
          picked = null;
          actionBars.clickSet(slotId, click);
        }}
      />
    {/if}
    {#if bar.managed}
      <p class="text-gold">The game manages this bar: it can't be changed here.</p>
    {/if}
    <div class="@container min-h-0 flex-1">
      <div
        class="flex h-full flex-col gap-3 overflow-y-auto @[30rem]:grid @[30rem]:grid-cols-[14rem_minmax(0,1fr)] @[30rem]:grid-rows-[repeat(2,minmax(0,1fr))] @[30rem]:overflow-hidden @[44rem]:grid-cols-[14rem_minmax(0,1fr)_13rem] @[44rem]:grid-rows-[minmax(0,1fr)]"
      >
        <div class="h-64 shrink-0 @[30rem]:col-start-1 @[30rem]:row-start-1 @[30rem]:h-auto @[30rem]:min-h-0">
          {#if catalog}
            <SkillList
              {catalog}
              player={bar.player}
              selected={rule ? toPickedAction(rule) : null}
              isDisabled={bar.managed || pending !== null}
              onPick={(action) => {
                chosen = selected;
                picked = { slot: selected, action };
              }}
            />
          {:else}
            <p class="text-ink-muted">
              {actionBars.isReadingCatalog
                ? "Reading the game's list…"
                : "The game's list couldn't be read: nothing can be added now."}
            </p>
          {/if}
        </div>
        <div
          class="min-w-0 shrink-0 @[30rem]:col-start-2 @[30rem]:row-span-2 @[30rem]:row-start-1 @[30rem]:min-h-0 @[30rem]:overflow-y-auto @[44rem]:row-span-1"
        >
          {#if pending}
            <p class="text-ink-muted">Save or undo the order to edit a slot.</p>
          {:else if rule}
            <!-- A new editor once the slot or its rule changes: its draft starts from it. -->
            {#key `${bar.setName} ${selected} ${JSON.stringify(rule)} ${catalog !== null}`}
              <SkillConfigurator
                {slotId}
                {rule}
                kind={getActionKind(rule, catalog)}
                name={getActionName(getActionId(rule), catalog)}
                action={listed}
                iconUrl={getActionIconUrl(toPickedAction(rule), catalog)}
                isReadOnly={bar.managed}
                isLocked={isLocked && draftAction !== null}
                onSave={(conditions, isEnabled, excludedMonsters) => {
                  chosen = selected;
                  const action = toPickedAction(rule);
                  edit({ action, conditions, isEnabled, excludedMonsters });
                }}
                onKeep={(conditions, isEnabled, excludedMonsters) => {
                  const action = toPickedAction(rule);
                  savedActions.add({ action, conditions, isEnabled, excludedMonsters });
                }}
                onRemove={current && !draftAction
                  ? () => {
                      chosen = selected;
                      // Else the action picked there before would come back as a draft.
                      picked = null;
                      edit(null);
                    }
                  : null}
              />
            {/key}
          {:else}
            <p class="text-ink-muted">Slot {selected + 1} is empty. Pick an action from the list.</p>
          {/if}
        </div>
        <aside
          aria-label="Configured actions"
          class="h-64 shrink-0 border-t border-line pt-2 @[30rem]:col-start-1 @[30rem]:row-start-2 @[30rem]:h-auto @[30rem]:min-h-0 @[44rem]:col-start-3 @[44rem]:row-start-1 @[44rem]:border-t-0 @[44rem]:border-l @[44rem]:pt-0 @[44rem]:pl-2"
        >
          {#if catalog}
            <SavedActionList
              {catalog}
              player={bar.player}
              isDisabled={bar.managed || pending !== null}
              onApply={(key) => applySaved(key, selected)}
            />
          {/if}
        </aside>
      </div>
    </div>

    <div class="shrink-0 border-t border-line pt-2">
      <SkillDock
        {bar}
        slots={shownSlots}
        isMoved={pending !== null}
        {catalog}
        {selected}
        onSelect={(slot) => {
          chosen = slot;
          picked = null;
        }}
        onMove={move}
        onDropSaved={bar.managed || pending ? undefined : applySaved}
      />
      {#if pending}
        <div class="flex flex-wrap items-center justify-end gap-2">
          <p class="mr-auto text-gold">
            {orderProblem ?? 'Not saved yet. Saving overwrites this set with the bar as shown.'}
          </p>
          <button
            type="button"
            class="min-h-8 rounded-md border border-line-strong px-3 hover:border-focus"
            onclick={() => (moved = null)}
          >
            Undo
          </button>
          <button
            type="button"
            class="min-h-8 rounded-md border border-focus px-3 font-semibold enabled:hover:bg-focus/15 disabled:opacity-40"
            disabled={orderProblem !== null}
            onclick={saveOrder}
          >
            Save order to “{pending.setName}”
          </button>
        </div>
      {/if}
    </div>
  {/if}
</PaneWindow>
