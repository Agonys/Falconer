<script lang="ts">
  import Clock from '@lucide/svelte/icons/clock';
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import Lock from '@lucide/svelte/icons/lock';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import type { Prey } from '@shared/views/Prey';
  import { countPreyTimeLeft } from './countPreyTimeLeft';
  import { formatPreyTime } from './formatPreyTime';
  import PreyActive from './PreyActive.svelte';
  import PreyLocked from './PreyLocked.svelte';
  import PreySelection from './PreySelection.svelte';

  interface Props {
    prey: Prey;
    index: number;
    hunts: HuntSummary[] | null;
    currentHunt: HuntSummary | null;
    gold: number | null;
    /** The clock the countdown and "Free in" go by. */
    now: number;
    isPending: boolean;
    /** This slot's click is the one unanswered: nothing in it can be used. */
    isBusy: boolean;
    isRefused: boolean;
    onPick(index: number): void;
    onReroll(): void;
  }

  let { prey, index, hunts, currentHunt, gold, now, isPending, isBusy, isRefused, onPick, onReroll }: Props =
    $props();

  const slot = $derived(prey.slots[index]);
  const remainingMs = $derived(countPreyTimeLeft(prey, slot, now));
</script>

<section
  class="relative flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-surface-raised p-3"
  aria-label="Prey slot {index + 1}"
  aria-busy={isBusy}
  inert={isBusy}
>
  <header class="flex items-center justify-between gap-2">
    <h4 class="font-bold">Slot {index + 1}</h4>
    {#if slot.state === 'locked'}
      <span class="flex items-center gap-1 text-ink-muted">
        <Lock size={13} aria-hidden="true" />Locked
      </span>
    {:else if slot.state === 'active'}
      <span
        class="flex items-center gap-1 tabular-nums"
        title={prey.countingSince === null ? 'Prey time only runs on a hunt' : 'Time left'}
      >
        <Clock size={13} aria-hidden="true" />{formatPreyTime(remainingMs)}
      </span>
    {/if}
  </header>

  {#if slot.state === 'locked'}
    <PreyLocked unlock={slot.unlock} />
  {:else if slot.state === 'active' && slot.monster}
    <PreyActive
      {prey}
      {slot}
      monster={slot.monster}
      {remainingMs}
      {gold}
      {now}
      {isPending}
      {onReroll}
    />
  {:else if slot.state === 'selection'}
    <PreySelection
      {prey}
      {slot}
      {hunts}
      {currentHunt}
      {gold}
      {now}
      {isPending}
      {onPick}
      {onReroll}
    />
  {:else}
    <p class="text-ink-muted">
      "Pick any creature" is open for this slot: finish it in regular mode.
    </p>
  {/if}

  {#if isRefused}
    <p class="text-xs text-loss" role="status">The game refused that.</p>
  {/if}

  {#if isBusy}
    <div class="absolute inset-0 grid place-items-center rounded-lg bg-surface/70">
      <LoaderCircle class="animate-spin text-ink" size={32} aria-hidden="true" />
    </div>
  {/if}
</section>
