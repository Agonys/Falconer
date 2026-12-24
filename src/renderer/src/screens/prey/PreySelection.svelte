<script lang="ts">
  import Crosshair from '@lucide/svelte/icons/crosshair';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import type { Prey, PreySlot } from '@shared/views/Prey';
  import { describePreyBonus } from './describePreyBonus';
  import { findMonsterHunts } from './findMonsterHunts';
  import { isHuntedMonster } from './isHuntedMonster';
  import PreyCardIcon from './PreyCardIcon.svelte';
  import PreyHuntBadges from './PreyHuntBadges.svelte';
  import PreyMonsterPicture from './PreyMonsterPicture.svelte';
  import PreyRerollButton from './PreyRerollButton.svelte';
  import PreyStars from './PreyStars.svelte';

  interface Props {
    prey: Prey;
    slot: PreySlot;
    /** The hunt catalog; null until the game said it. */
    hunts: HuntSummary[] | null;
    /** The hunt the character is on now; null off a hunt. */
    currentHunt: HuntSummary | null;
    gold: number | null;
    now: number;
    isPending: boolean;
    onPick(index: number): void;
    onReroll(): void;
  }

  let { prey, slot, hunts, currentHunt, gold, now, isPending, onPick, onReroll }: Props = $props();

  // Picking one here is only ours: the game hears of it on "Select".
  let selectedName = $state<string | null>(null);

  const selectedIndex = $derived(
    slot.candidates.findIndex((monster) => monster.name === selectedName),
  );
  const selected = $derived(slot.candidates[selectedIndex] ?? null);
  const huntNames = $derived(
    selected && hunts ? findMonsterHunts(hunts, selected.name).map(({ name }) => name) : [],
  );
  const boost = $derived(
    slot.bonus ? describePreyBonus(slot.bonus, selected?.name ?? null) : null,
  );
</script>

<ul class="grid grid-cols-3 gap-2" aria-label="Monsters to choose from">
  {#each slot.candidates as monster (monster.name)}
    {@const isHunted = isHuntedMonster(currentHunt, monster.name)}
    <li class="flex">
      <button
        type="button"
        class={[
          'flex w-full min-w-0 flex-col items-center gap-1.5 rounded-md border bg-surface px-1.5 py-3 hover:border-focus',
          monster.name === selectedName
            ? 'border-focus'
            : isHunted
              ? 'border-gold'
              : 'border-line',
        ]}
        aria-pressed={monster.name === selectedName}
        title={isHunted ? `${monster.name}: in the hunt you are on now` : monster.name}
        onclick={() => (selectedName = monster.name)}
      >
        <PreyMonsterPicture {monster} size={48} />
        <span class="line-clamp-2 w-full text-center text-xs wrap-break-word">{monster.name}</span>
        {#if isHunted}
          <span class="flex items-center gap-1 text-[11px] leading-4 font-bold text-gold">
            <Crosshair size={11} aria-hidden="true" />Hunting
          </span>
        {/if}
      </button>
    </li>
  {/each}
</ul>

<div class="flex min-h-36 flex-col justify-center gap-2 rounded-md border border-line bg-surface p-3">
  {#if selected}
    <div class="flex gap-3">
      <PreyMonsterPicture monster={selected} />
      <div class="flex min-w-34.5 flex-col gap-1">
        <strong class="truncate">{selected.name}</strong>
        {#if slot.bonus && boost}
          <span class="text-sm">{boost.label} <strong>{boost.value}</strong></span>
          <PreyStars stars={slot.bonus.stars} />
        {:else}
          <span class="text-xs text-ink-muted">No boost rolled yet.</span>
        {/if}
      </div>
      {#if huntNames.length > 0}
        <PreyHuntBadges names={huntNames} />
      {/if}
    </div>
    {#if boost?.description}
      <p class="text-xs text-ink-muted">{boost.description}</p>
    {/if}
    <button
      type="button"
      class="min-h-8 py-1 rounded-md border border-focus hover:bg-surface-sunken disabled:opacity-50"
      disabled={isPending}
      onclick={() => onPick(selectedIndex)}
    >
      Select {selected.name}
    </button>
  {:else}
    <div class="flex flex-col items-center gap-2 text-center">
      <strong>Pending monster selection</strong>
      <span class="text-xs text-ink-muted">Select a monster and confirm it here to apply the boost.</span>
      {#if slot.bonus && boost}
        <span class="text-xs">{boost.label} <strong>{boost.value}</strong></span>
        <PreyStars stars={slot.bonus.stars} />
      {/if}
    </div>
  {/if}
</div>

<PreyRerollButton {slot} price={prey.rerollPrice} {gold} {now} {isPending} {onReroll} />

<button
  type="button"
  class="flex min-h-8 py-1 items-center justify-center gap-1.5 rounded-md border border-line-strong opacity-50"
  disabled
  title="Only in regular mode for now"
>
  Pick any creature — {prey.selectCost}
  <PreyCardIcon />
</button>
