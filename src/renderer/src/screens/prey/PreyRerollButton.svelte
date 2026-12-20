<script lang="ts">
  import List from '@lucide/svelte/icons/list';
  import type { PreySlot } from '@shared/views/Prey';
  import { formatGoldAmount } from './formatGoldAmount';
  import { formatFreeIn } from './formatPreyTime';

  interface Props {
    slot: PreySlot;
    price: number;
    gold: number | null;
    now: number;
    /** A click of ours is still unanswered. */
    isPending: boolean;
    onReroll(): void;
  }

  let { slot, price, gold, now, isPending, onReroll }: Props = $props();

  let isAsking = $state(false);

  const waitMs = $derived((slot.freeRerollAt ?? 0) - now);
  const isFree = $derived(waitMs <= 0);
  const isShort = $derived(!isFree && gold !== null && gold < price);

  // A new list cancels an active prey: that one is asked about first.
  function click(): void {
    if (slot.state === 'active') isAsking = true;
    else onReroll();
  }

  function confirm(): void {
    isAsking = false;
    onReroll();
  }
</script>

<div class="flex flex-col items-center gap-1">
  {#if isAsking}
    <p class="text-center text-xs text-loss">
      Are you sure? The current prey is cancelled{isFree
        ? ''
        : ` and ${formatGoldAmount(price)} gp are spent`}.
    </p>
    <div class="flex w-full gap-2">
      <button
        type="button"
        class="min-h-8 py-1 flex-1 rounded-md border border-loss text-loss hover:bg-surface-sunken disabled:opacity-50"
        disabled={isPending || isShort}
        onclick={confirm}
      >
        Yes, new list
      </button>
      <button
        type="button"
        class="min-h-8 py-1 flex-1 rounded-md border border-line-strong hover:border-focus"
        onclick={() => (isAsking = false)}
      >
        Keep prey
      </button>
    </div>
  {:else}
    <button
      type="button"
      class="flex min-h-8 py-1 w-full items-center justify-center gap-1.5 rounded-md border border-line-strong enabled:hover:border-focus disabled:opacity-50"
      disabled={isPending || isShort}
      title={isShort ? 'Not enough gold' : undefined}
      onclick={click}
    >
      <List size={14} aria-hidden="true" />
      New list — {isFree ? 'free' : `${formatGoldAmount(price)} gp`}
    </button>
  {/if}
  {#if !isFree}
    <span class="text-xs text-ink-muted">Free in {formatFreeIn(waitMs)}</span>
  {/if}
</div>
