<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import type { ItemCells } from '@renderer/screens/character/ItemBoard.svelte';
  import ItemCell from '@renderer/screens/character/ItemCell.svelte';
  import type { AccountChestAction } from '@shared/views/AccountChestAction';
  import type { SheetChest } from '@shared/views/CharacterSheet';
  import ChestPrompt from './ChestPrompt.svelte';

  interface Props {
    /** null until the game answered the tab's click. */
    chest: SheetChest | null;
    /** The gold carried; null until said. */
    gold: number | null;
    cells: ItemCells;
    onAction: (action: AccountChestAction) => void;
  }

  let { chest, gold, cells, onAction }: Props = $props();

  /** What the player is asked before gold moves or is spent. */
  type Asked =
    | { type: 'deposit-gold' | 'withdraw-gold' }
    | { type: 'unlock-slot'; slot: number; price: number }
    | { type: 'unlock-gold'; phase: number; capacity: number; price: number };

  let asked = $state.raw<Asked | null>(null);
  const slotIndexes = $derived([...Array(chest?.totalSlotCount ?? 0).keys()]);

  const compact = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  const whole = (value: number) => value.toLocaleString('en-US');

  function isTooDear(price: number): boolean {
    return gold !== null && price > gold;
  }

  function confirm(action: AccountChestAction): void {
    onAction(action);
    asked = null;
  }

  const BUTTON_CLASSES =
    'min-h-7 rounded border border-line-strong px-2 enabled:hover:border-focus disabled:opacity-40';
</script>

<!-- A carried item dropped anywhere on this goes in the chest. -->
<div
  {...cells.markCell({ container: 'chest', index: -1 })}
  class="flex min-h-0 flex-1 flex-col gap-2 overflow-auto rounded-sm p-0.5"
>
  {#if !chest}
    <p class="text-ink-muted">Opening the chest…</p>
  {:else}
    <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span class="font-semibold">Gold</span>
      <span class="text-gold tabular-nums">{whole(chest.gold)} / {whole(chest.goldCapacity)}</span>
      <span class="ml-auto flex flex-wrap gap-1">
        <button
          type="button"
          class={BUTTON_CLASSES}
          disabled={chest.isBusy}
          onclick={() => (asked = { type: 'deposit-gold' })}
        >
          Deposit
        </button>
        <button
          type="button"
          class={BUTTON_CLASSES}
          disabled={chest.isBusy || chest.gold === 0}
          onclick={() => (asked = { type: 'withdraw-gold' })}
        >
          Withdraw
        </button>
        {#if chest.goldExpansion}
          {@const expansion = chest.goldExpansion}
          <button
            type="button"
            class={BUTTON_CLASSES}
            disabled={chest.isBusy}
            onclick={() => (asked = { type: 'unlock-gold', ...expansion })}
          >
            Expand ({compact.format(expansion.price)})
          </button>
        {/if}
      </span>
    </div>
    <p class="text-[11px] text-ink-muted">
      Shared by every character of this account. Drag or click an item to move it.
    </p>
    <div
      class={[
        'grid grid-cols-[repeat(auto-fill,2.5rem)] content-start gap-1 p-0.5',
        chest.isBusy && 'opacity-60',
      ]}
    >
      <!-- A slot is its place: the cells are keyed by it. -->
      {#each slotIndexes as index (index)}
        {@const pile = chest.piles[index]}
        {#if pile || index < chest.slotCount}
          <div {...cells.markCell({ container: 'chest', index })}>
            <ItemCell item={pile?.item ?? null} />
          </div>
        {:else if index === chest.slotCount && chest.nextSlotPrice !== null}
          {@const price = chest.nextSlotPrice}
          <button
            type="button"
            class="grid size-10 place-items-center rounded-sm border border-dashed border-gold/70 text-[10px] text-gold enabled:hover:border-focus"
            title="Open this slot for {whole(price)} gold"
            disabled={chest.isBusy}
            onclick={() => (asked = { type: 'unlock-slot', slot: index + 1, price })}
          >
            {compact.format(price)}
          </button>
        {:else}
          <div
            class="grid size-10 place-items-center rounded-sm border border-line text-ink-muted opacity-50"
            title="Locked"
            role="img"
            aria-label="Locked"
          >
            <Lock size={14} aria-hidden="true" />
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>

{#if chest && asked}
  {@const question = asked}
  {#if question.type === 'unlock-slot'}
    <ChestPrompt
      title="Open account chest slot {question.slot}"
      hint="{whole(question.price)} gold, paid once. Every character of this account can use the slot from now on."
      confirmLabel="Open for {compact.format(question.price)}"
      isDisabled={chest.isBusy || isTooDear(question.price)}
      onConfirm={() => confirm({ type: 'unlock-slot', slot: question.slot })}
      onClose={() => (asked = null)}
    />
  {:else if question.type === 'unlock-gold'}
    <ChestPrompt
      title="Expand the chest's gold capacity"
      hint="From {whole(chest.goldCapacity)} to {whole(question.capacity)} gold, for {whole(question.price)} gold paid once."
      confirmLabel="Expand for {compact.format(question.price)}"
      isDisabled={chest.isBusy || isTooDear(question.price)}
      onConfirm={() => confirm({ type: 'unlock-gold', phase: question.phase })}
      onClose={() => (asked = null)}
    />
  {:else}
    {@const isDeposit = question.type === 'deposit-gold'}
    <ChestPrompt
      title={isDeposit ? 'Deposit gold in the account chest' : 'Withdraw gold from the account chest'}
      hint={isDeposit
        ? `Room left in the chest: ${whole(Math.max(0, chest.goldCapacity - chest.gold))} gold.`
        : `The chest holds ${whole(chest.gold)} gold.`}
      confirmLabel={isDeposit ? 'Deposit' : 'Withdraw'}
      hasAmount
      isDisabled={chest.isBusy}
      onConfirm={(amount) => confirm({ type: question.type, amount })}
      onClose={() => (asked = null)}
    />
  {/if}
{/if}
