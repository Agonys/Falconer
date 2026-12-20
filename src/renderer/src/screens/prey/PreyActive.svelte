<script lang="ts">
  import Dice5 from '@lucide/svelte/icons/dice-5';
  import type { Prey, PreyMonster, PreySlot } from '@shared/views/Prey';
  import { describePreyBonus } from './describePreyBonus';
  import PreyCardIcon from './PreyCardIcon.svelte';
  import PreyMonsterPicture from './PreyMonsterPicture.svelte';
  import PreyRerollButton from './PreyRerollButton.svelte';
  import PreyStars from './PreyStars.svelte';

  interface Props {
    prey: Prey;
    slot: PreySlot;
    monster: PreyMonster;
    remainingMs: number;
    gold: number | null;
    now: number;
    isPending: boolean;
    onReroll(): void;
  }

  let { prey, slot, monster, remainingMs, gold, now, isPending, onReroll }: Props = $props();

  const percentLeft = $derived(
    slot.totalMs > 0 ? Math.min(100, Math.round((remainingMs / slot.totalMs) * 100)) : 0,
  );
  const boost = $derived(slot.bonus ? describePreyBonus(slot.bonus, monster.name) : null);
  const options = $derived([
    { id: 'auto-reroll', label: 'Auto bonus reroll', cost: prey.bonusRerollCost },
    { id: 'lock', label: 'Lock prey monster', cost: prey.selectCost },
  ]);
</script>

<div class="flex flex-col items-center gap-1">
  <PreyMonsterPicture {monster} size={96} />
  <strong class="text-base">{monster.name}</strong>
</div>

<div class="flex flex-col gap-1">
  <div class="flex justify-between text-xs text-ink-muted">
    <span>Remaining time</span>
    <span>{percentLeft}%</span>
  </div>
  <div class="h-1.5 overflow-hidden rounded-full bg-surface-sunken">
    <div class="h-full bg-focus" style:width="{percentLeft}%"></div>
  </div>
</div>

{#if slot.bonus && boost}
  <div class="flex flex-col gap-1.5 rounded-md border border-line bg-surface p-3">
    <span class="text-xs text-ink-muted uppercase">{boost.label}</span>
    <strong class="text-2xl">{boost.value}</strong>
    <PreyStars stars={slot.bonus.stars} />
    <span class="text-xs text-ink-muted">{boost.description}</span>
  </div>
{/if}

<button
  type="button"
  class="flex min-h-8 py-1 items-center justify-center gap-1.5 rounded-md border border-line-strong opacity-50"
  disabled
  title="Only in regular mode for now"
>
  <Dice5 size={14} aria-hidden="true" />
  Reroll bonus — {prey.bonusRerollCost}
  <PreyCardIcon />
</button>

<PreyRerollButton {slot} price={prey.rerollPrice} {gold} {now} {isPending} {onReroll} />

<div class="flex flex-col gap-1.5">
  {#each options as option (option.id)}
    <label class="flex items-center gap-2 text-ink-muted" title="Only in regular mode for now">
      <input type="checkbox" checked={slot.option === option.id} disabled />
      <span class="flex-1">{option.label}</span>
      <span class="flex items-center gap-1 text-xs">
        {option.cost}
        <PreyCardIcon size={14} />
      </span>
    </label>
  {/each}
</div>
