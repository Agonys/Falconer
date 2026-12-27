<script lang="ts">
  import Gem from '@lucide/svelte/icons/gem';
  import X from '@lucide/svelte/icons/x';
  import { closeOnBackdropClick } from '@renderer/components/closeOnBackdropClick';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import { imbuementIconUrl } from '@renderer/library/iconUrls';
  import ItemCell from '@renderer/screens/character/ItemCell.svelte';
  import { imbuingWindows } from '@renderer/stores/imbuingWindows.svelte';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { CharacterSheet } from '@shared/views/CharacterSheet';
  import { onMount } from 'svelte';
  import { buildImbuingBill, type ImbuingCost, listMultipliers } from './buildImbuingBill';
  import { countCarried } from './countCarried';
  import { countOwned } from './countOwned';
  import ImbuingActive from './ImbuingActive.svelte';
  import ImbuingBillPanel from './ImbuingBillPanel.svelte';
  import ImbuingConfirm from './ImbuingConfirm.svelte';
  import ImbuingItems from './ImbuingItems.svelte';
  import ImbuingOffers from './ImbuingOffers.svelte';
  import { listImbuementLines } from './listImbuementLines';
  import { listImbuingItems } from './listImbuingItems';
  import MaterialMenu from './MaterialMenu.svelte';
  import { nameTier } from './tierNames';

  interface Props {
    characterId: string;
    slotId: string;
    sheet: CharacterSheet;
  }

  let { characterId, slotId, sheet }: Props = $props();

  const choices = $derived(imbuingWindows.get(characterId));
  const view = $derived(ownViews.get(slotId, 'imbuing'));
  const shrine = $derived(view?.shrine ?? null);
  const items = $derived(sheet.inventory ? listImbuingItems(sheet.inventory) : []);
  const carried = $derived(sheet.inventory ? countCarried(sheet.inventory) : {});
  const chosen = $derived(items.find(({ target }) => target.uid === choices?.itemUid) ?? null);
  const step = $derived(chosen ? (choices?.step ?? 'items') : 'items');
  const active = $derived(chosen?.slots[choices?.slot ?? 0] ?? null);
  const lines = $derived(shrine && chosen ? listImbuementLines(shrine.offers, chosen) : []);
  const offer = $derived.by(() => {
    if (!shrine || !choices) return null;
    if (active) return shrine.offers.find(({ id }) => id === active.id) ?? null;

    const line = lines.find(({ id }) => id === choices.line);

    return line?.tiers.find(({ tier }) => tier === choices.tier) ?? null;
  });
  const timeLeftMs = $derived(active?.remainingMs ?? 0);
  const multipliers = $derived(shrine ? listMultipliers(shrine, timeLeftMs) : []);
  const bill = $derived.by(() => {
    if (!shrine || !offer || !choices || multipliers.length === 0) return null;

    const carriedThen = view?.carriedThen ?? {};

    return buildImbuingBill(shrine, offer, choices, timeLeftMs, sheet.gold, (itemId, available) =>
      countOwned(itemId, available, carriedThen, carried),
    );
  });
  const isInGame = $derived(ownConnections.statuses[slotId]?.state === 'in-game');
  /** The game's shrine is in the city alone. */
  const isInCity = $derived(workspace.inGame[slotId]?.isInCity ?? false);
  const isWaiting = $derived(
    choices !== null &&
      !choices.isUnanswered &&
      choices.waitingFor === (view?.answers ?? 0) &&
      choices.resultAtSend === (view?.result?.number ?? 0),
  );
  const result = $derived(
    view?.result && view.result.number > (choices?.resultsSeen ?? 0) ? view.result : null,
  );
  /** A filled slot has nothing to pick: in a narrow window it shows its bill at once. */
  const showsBill = $derived(step === 'bill' || active !== null);

  let menu = $state<{ cost: ImbuingCost; point: { x: number; y: number } } | null>(null);
  let dialog = $state<HTMLDivElement>();

  onMount(() => {
    dialog?.focus();
    ownViews.load(slotId, 'imbuing');
  });

  function change(choices: Parameters<typeof imbuingWindows.change>[1]): void {
    imbuingWindows.change(characterId, choices);
  }

  function close(): void {
    imbuingWindows.close(characterId);
  }

  function retry(): void {
    imbuingWindows.send(characterId, slotId, { type: 'open' });
  }

  /** The confirmed click: one message. */
  function confirm(): void {
    if (!choices || !chosen) return;

    const { confirming, slot, protect, useGoldTokens } = choices;
    change({ confirming: null });
    if (confirming === 'clear') {
      imbuingWindows.send(characterId, slotId, { type: 'clear', target: chosen.target, slot });
      return;
    }
    if (!offer || !bill) return;

    imbuingWindows.send(characterId, slotId, {
      type: 'apply',
      target: chosen.target,
      slot,
      imbuementId: offer.id,
      protect,
      useGoldTokens,
      durationMultiplier: bill.durationMultiplier,
    });
  }

  function openMarket(cost: ImbuingCost): void {
    menu = null;
    if (cost.itemId === shrine?.goldTokenItemId) {
      imbuingWindows.showAtTraders(characterId, slotId, cost.name);
      return;
    }

    imbuingWindows.showInMarket(characterId, slotId, cost.itemId);
  }

  function closeByKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;

    if (menu) menu = null;
    else if (choices?.confirming) change({ confirming: null });
    else close();
  }

  const confirmation = $derived.by(() => {
    if (!isInCity || !choices?.confirming || !chosen) return null;

    const itemName = chosen.item.stats.name;
    if (choices.confirming === 'clear') {
      if (!active || !shrine) return null;

      return {
        title: 'Remove this imbuement?',
        text: `${active.name} comes off ${itemName} for ${shrine.removeCost.toLocaleString()} gp. Nothing is refunded: the materials and the hunt time left on it are gone.`,
        confirmLabel: 'Remove',
      };
    }
    if (!offer || !bill) return null;

    const paid = choices.useGoldTokens
      ? `${bill.costs[0]?.need ?? 0} gold tokens`
      : 'the materials on the bill';
    const risk = choices.protect
      ? 'Protected: it lands with 100% success.'
      : `${bill.successPercent}% success. A failed attempt still consumes what you pay.`;
    const where = active ? `onto ${offer.name}` : `of ${offer.name} into slot ${choices.slot + 1}`;

    return {
      title: active ? `Add hunt time to ${offer.name}?` : `Imbue ${itemName}?`,
      text: `${bill.hours}h of hunting ${where} on ${itemName}, for ${bill.price.toLocaleString()} gp and ${paid}. ${risk}`,
      confirmLabel: active ? `Add ${bill.hours}h` : 'Imbue',
    };
  });
</script>

{#snippet askAgain(label: string)}
  <button
    type="button"
    class="min-h-8 rounded border border-line-strong px-3 hover:border-focus"
    onclick={retry}
  >
    {label}
  </button>
{/snippet}

<!-- Over the pane alone: the other panes may hold game views, which a window would sit under. -->
<div
  role="presentation"
  class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  {@attach closeOnBackdropClick(close)}
>
  <!-- One height whatever it shows: nothing moves under the pointer. -->
  <div
    bind:this={dialog}
    class="@container relative flex h-[38rem] max-h-full w-[38.75rem] max-w-full flex-col overflow-hidden rounded-lg border border-line-strong bg-surface text-xs outline-none"
    role="dialog"
    aria-label="Imbuement shrine"
    tabindex="-1"
    onkeydown={closeByKey}
  >
    <header class="flex items-center gap-2.5 border-b border-line bg-surface-raised px-3 py-1.5">
      <h4 class="flex-1 text-sm font-semibold">Imbuement shrine</h4>
      {#if isWaiting && shrine}
        <LoadingSpinner size="sm" />
      {/if}
      {#if sheet.gold !== null}
        <span class="font-mono text-gold">{sheet.gold.toLocaleString()} gp</span>
      {/if}
      <button
        type="button"
        class="grid size-7 place-items-center rounded border border-line-strong hover:border-focus"
        aria-label="Close"
        onclick={close}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </header>

    {#if isInGame && isInCity && shrine && choices?.isUnanswered}
      <div class="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <p class="text-loss" role="status">The shrine didn't answer.</p>
        {@render askAgain('Try again')}
      </div>
    {/if}

    <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {#if !isInGame}
        <p class="p-3 text-ink-muted">The character isn't in the game right now.</p>
      {:else if !isInCity}
        <p class="m-auto p-3 text-ink-muted">The imbuement shrine is only available in the city.</p>
      {:else if !shrine}
        <div class="m-auto flex flex-col items-center gap-2 p-3">
          {#if isWaiting}
            <LoadingSpinner size="md" />
          {:else if choices?.isUnanswered}
            <p class="text-ink-muted">The shrine didn't answer.</p>
            {@render askAgain('Try again')}
          {:else}
            <!-- Back in the city with the window open: nothing is sent by itself. -->
            {@render askAgain('Open the shrine')}
          {/if}
        </div>
      {:else if step === 'items' || !chosen}
        <p class="border-b border-line px-3 py-2 text-ink-muted">Pick a slot of one of your items.</p>
        <ImbuingItems {items} onPick={(uid, slot) => imbuingWindows.pickSlot(characterId, uid, slot)} />
      {:else if choices}
        <div class="flex items-center gap-2.5 border-b border-line px-3 py-1.5">
          <button
            type="button"
            class="min-h-7 rounded border border-line-strong px-2 hover:border-focus"
            onclick={() => change({ step: 'items' })}
          >
            ‹ Items
          </button>
          <ItemCell item={chosen.item} />
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold first-letter:uppercase">{chosen.item.stats.name}</p>
            <p class="text-[11px] text-ink-muted">{chosen.where} · slot {choices.slot + 1}</p>
          </div>
        </div>
        {#if result}
          <p
            class={['border-b border-line px-3 py-1.5', result.ok ? 'text-gain' : 'text-loss']}
            role="status"
          >
            {result.message}
          </p>
        {/if}
        <div class="grid flex-1 grid-cols-[15rem_minmax(0,1fr)] @max-[520px]:block">
          <section
            class={['flex flex-col gap-2 px-3 py-2.5', showsBill && '@max-[520px]:hidden']}
            aria-label="Imbuements"
          >
            {#if active}
              <p class="text-ink-muted">This slot holds an imbuement.</p>
            {:else}
              <ImbuingOffers
                {lines}
                tier={choices.tier}
                line={choices.line}
                onTier={(tier) => change({ tier })}
                onLine={(line) => change({ line, step: 'bill' })}
              />
            {/if}
          </section>
          <section
            class={[
              'flex flex-col gap-2 border-l border-line px-3 py-2.5 @max-[520px]:border-l-0',
              !showsBill && '@max-[520px]:hidden',
            ]}
            aria-label="Bill"
          >
            {#if !active}
              <button
                type="button"
                class="hidden self-start rounded border border-line-strong px-2 py-1 @max-[520px]:block"
                onclick={() => change({ step: 'list' })}
              >
                ‹ Imbuements
              </button>
            {/if}
            {#if active}
              <p class="flex items-center gap-2 font-semibold">
                <GameIcon src={imbuementIconUrl(active.id)} fallback={Gem} size={32} />
                {active.name}
              </p>
              <ImbuingActive imbuement={active} />
            {:else if offer}
              <p class="flex items-center gap-2 font-semibold">
                <GameIcon src={imbuementIconUrl(offer.id)} fallback={Gem} size={32} />
                {nameTier(offer.tier)}
                {offer.name.replace(/^\S+\s/, '')}
              </p>
            {:else}
              <p class="text-ink-muted">Pick an imbuement to see its bill.</p>
            {/if}
            {#if bill}
              <ImbuingBillPanel
                {bill}
                {multipliers}
                baseDurationMs={shrine.durationMs}
                useGoldTokens={choices.useGoldTokens}
                protect={choices.protect}
                isAdding={active !== null}
                {isWaiting}
                onDuration={(durationMultiplier) => change({ durationMultiplier })}
                onPayment={(useGoldTokens) => change({ useGoldTokens })}
                onProtect={(protect) => change({ protect })}
                onCostMenu={(cost, point) => (menu = { cost, point })}
                onApply={() => change({ confirming: 'apply' })}
              />
            {:else if active && multipliers.length === 0}
              <p class="text-ink-muted">This slot is full: more time goes on once some is used.</p>
            {/if}
            {#if active}
              <button
                type="button"
                class="min-h-8 flex-none rounded border border-loss/60 text-loss disabled:border-line disabled:text-ink-muted"
                disabled={isWaiting || (sheet.gold !== null && sheet.gold < shrine.removeCost)}
                onclick={() => change({ confirming: 'clear' })}
              >
                Remove · {shrine.removeCost.toLocaleString()} gp
              </button>
            {/if}
          </section>
        </div>
      {/if}
    </div>

    {#if confirmation}
      <ImbuingConfirm
        {...confirmation}
        onConfirm={confirm}
        onCancel={() => change({ confirming: null })}
      />
    {/if}
    {#if menu}
      {@const cost = menu.cost}
      <MaterialMenu
        name={cost.name}
        point={menu.point}
        onMarket={() => openMarket(cost)}
        onClose={() => (menu = null)}
      />
    {/if}
  </div>
</div>
