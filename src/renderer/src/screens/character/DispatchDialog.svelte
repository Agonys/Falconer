<script lang="ts">
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { buildDispatchRows } from '@shared/dispatchLoot/buildDispatchRows';
  import { getDispatchTotals } from '@shared/dispatchLoot/getDispatchTotals';
  import type { CharacterSheet } from '@shared/views/CharacterSheet';
  import type { SellRules } from '@shared/views/DispatchLoot';
  import { onMount } from 'svelte';
  import DispatchRowItem from './DispatchRowItem.svelte';
  import { formatCountdown } from './formatCountdown';

  interface Props {
    slotId: string;
    sheet: CharacterSheet;
  }

  let { slotId, sheet }: Props = $props();

  const view = $derived(sheet.dispatch);
  const rows = $derived(buildDispatchRows(sheet.inventory?.backpack ?? [], view));
  const totals = $derived(getDispatchTotals(rows));

  let now = $state(Date.now());
  let dialog: HTMLDivElement | undefined = $state();

  /** Five 50px rows and the four gaps between them; the list's `min-h` class says the same. */
  const FIVE_ROWS_HEIGHT = '16.625rem';
  /** The dialog's own two gaps (`gap-2`), padding (`p-3`) and border around those three parts. */
  const FRAME_HEIGHT = '2.5rem + 2px';

  /** The heights of what is above and below the list: text wraps, so they change with the width. */
  let headerHeight = $state(0);
  let footerHeight = $state(0);
  /** The dialog's height with five rows in its list: it is never capped under this. */
  const fiveRowsDialogHeight = $derived(
    `calc(${headerHeight + footerHeight}px + ${FIVE_ROWS_HEIGHT} + ${FRAME_HEIGHT})`,
  );

  onMount(() => {
    dialog?.focus();
    const timer = setInterval(() => {
      now = Date.now();
    }, 500);

    return () => clearInterval(timer);
  });

  const cooldown = $derived(
    view.reach === 'hunt' ? formatCountdown(view.cooldownEndsAt, now) : null,
  );
  const preview = $derived(formatCountdown(view.preview?.endsAt ?? null, now));
  const nextSale = $derived(
    view.sellRules?.everyHalfHour ? formatCountdown(view.sellTimerEndsAt, now) : null,
  );
  const canDispatch = $derived(view.reach !== null && cooldown === null && totals.count > 0);
  const summary = $derived.by(() => {
    if (totals.count === 0) return 'Nothing marked';

    const gold = totals.gold > 0 ? ` · ${totals.gold.toLocaleString()} gp` : '';

    return `${totals.count.toLocaleString()} items${gold}`;
  });

  function setRule(rule: keyof SellRules, isOn: boolean): void {
    if (view.sellRules) dispatchLoot.setRules(slotId, { ...view.sellRules, [rule]: isOn });
  }

  /** One message; the window closes, as the game's does. */
  function dispatch(): void {
    dispatchLoot.dispatch(slotId);
    dispatchLoot.close();
  }

  const BUTTON_CLASSES = 'min-h-8 rounded-md border px-3 text-xs';

  /** Set by a press on the backdrop, cleared when it is released inside the window (a drag). */
  let pressStartedOnBackdrop = false;

  /** The backdrop is the overlay itself: a press or release inside the window is a child's event. */
  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }
</script>

<!-- Over the pane alone: the other panes may hold game views, which a window would sit under. -->
<!-- The click only closes: the backdrop covers what is under it, so nothing else gets the press. -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Close: Escape and the buttons inside are the keyboard's way. -->
<div
  role="presentation"
  class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  onpointerdown={(event) => {
    pressStartedOnBackdrop = isOnBackdrop(event);
  }}
  onpointerup={(event) => {
    pressStartedOnBackdrop &&= isOnBackdrop(event);
  }}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) dispatchLoot.close();
  }}
>
  <div
    bind:this={dialog}
    class="flex w-[32.5rem] max-w-full flex-col gap-2 overflow-auto rounded-lg border border-line-strong bg-surface p-3 outline-none"
    style:max-height="min(100%, max(50%, {fiveRowsDialogHeight}))"
    role="dialog"
    aria-label="Dispatch loot"
    tabindex="-1"
    onkeydown={(event) => {
      if (event.key === 'Escape') dispatchLoot.close();
    }}
  >
    <div class="flex shrink-0 flex-col gap-2" bind:offsetHeight={headerHeight}>
      <h4 class="text-sm font-semibold">Dispatch loot</h4>

      {#if view.reach === 'hunt' && view.isPremium && view.sellRules}
        <fieldset class="flex flex-wrap items-center gap-x-3 text-xs" aria-label="Sell on its own">
          <span class="font-semibold">Sell on its own when...</span>
          <label class="flex items-center gap-1">
            <input
              type="checkbox"
              class="accent-focus"
              checked={view.sellRules.onCapacityFull}
              onchange={(event) => setRule('onCapacityFull', event.currentTarget.checked)}
            />
            The backpack fills up
          </label>
          <label class="flex items-center gap-1">
            <input
              type="checkbox"
              class="accent-focus"
              checked={view.sellRules.everyHalfHour}
              onchange={(event) => setRule('everyHalfHour', event.currentTarget.checked)}
            />
            Every 30 minutes
          </label>
          {#if nextSale}
            <span class="text-ink-muted">Next in: {nextSale}</span>
          {/if}
        </fieldset>
      {/if}

      <p class="text-[11px] text-ink-muted">
        {#if view.reach === 'hunt'}
          A courier carries the marked loot out of the hunt: every 30 minutes with Premium, once an
          hour without.
        {:else if view.reach === null}
          Loot can only be dispatched from the city or a hunt.
        {/if}
        Click an item to send it to the next place it can go. The marks are kept for next time.
      </p>
      {#if preview}
        <p class="text-xs text-gold">
          {view.preview?.trigger === 'capacity' ? 'Backpack full: ' : ''}the marked loot goes in
          {preview}.
        </p>
      {/if}
    </div>

    {#if view.markedItemIds === null}
      <p class="text-xs text-ink-muted">The game hasn't said what's marked yet.</p>
    {:else if rows.length === 0}
      <p class="text-xs text-ink-muted">Nothing in the backpack can be dispatched.</p>
    {:else}
      <!-- Never under five rows; fewer than that keep their own height. -->
      <ul
        class={[
          'flex flex-col gap-1 overflow-y-auto',
          rows.length < 5 ? 'shrink-0' : 'min-h-[16.625rem]',
        ]}
      >
        {#each rows as row (row.item.itemId)}
          <DispatchRowItem
            {row}
            isInGuild={view.isInGuild}
            onMark={(destination) => dispatchLoot.mark(slotId, row.item.itemId, destination)}
          />
        {/each}
      </ul>
    {/if}

    <div
      class="mt-auto flex shrink-0 flex-wrap items-center justify-end gap-2"
      bind:offsetHeight={footerHeight}
    >
      <p class="mr-auto text-xs font-semibold">{summary}</p>
      {#if preview}
        <button
          type="button"
          class="{BUTTON_CLASSES} border-line hover:border-focus"
          onclick={() => {
            dispatchLoot.skip(slotId);
            dispatchLoot.close();
          }}
        >
          Skip this one
        </button>
      {/if}
      <button
        type="button"
        class="{BUTTON_CLASSES} border-line-strong bg-surface-raised hover:border-focus"
        onclick={() => dispatchLoot.close()}
      >
        {preview ? 'Close' : 'Cancel'}
      </button>
      <button
        type="button"
        class="{BUTTON_CLASSES} border-gold/70 text-gold enabled:hover:border-focus disabled:opacity-40"
        disabled={!canDispatch}
        onclick={dispatch}
      >
        {cooldown ? `Next dispatch in ${cooldown}` : 'Dispatch'}
      </button>
    </div>
  </div>
</div>
