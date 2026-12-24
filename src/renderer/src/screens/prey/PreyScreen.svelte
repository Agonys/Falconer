<script lang="ts">
  import Coins from '@lucide/svelte/icons/coins';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { huntEntries } from '@renderer/stores/huntEntries.svelte';
  import { huntLists } from '@renderer/stores/huntLists.svelte';
  import { preyViews } from '@renderer/stores/preyViews.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { formatGoldAmount } from './formatGoldAmount';
  import PreyCardIcon from './PreyCardIcon.svelte';
  import PreySlotCard from './PreySlotCard.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const GOLD_COIN_ITEM_ID = 3031;
  const TICK_MS = 1000;
  /** A click the game never answered stops blocking after this. */
  const ANSWER_WAIT_MS = 5000;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const view = $derived(slotId ? preyViews.get(slotId) : null);
  const hunts = $derived(slotId ? huntLists.get(slotId) : null);
  // The hunt the character is on now: none in the city, at a boss or before the catalog.
  const currentId = $derived(slotId ? huntEntries.get(slotId)?.place.huntId : null);
  const currentHunt = $derived(hunts?.find((hunt) => hunt.id === currentId) ?? null);

  let now = $state(Date.now());
  /** The click still unanswered: its slot, and what the game had said by then. */
  let sent = $state.raw<{ slot: number; revision: number; results: number; at: number } | null>(
    null,
  );

  const isPending = $derived(
    sent !== null &&
      view?.prey?.revision === sent.revision &&
      !isRefusedSince(sent.results) &&
      now - sent.at < ANSWER_WAIT_MS,
  );
  /** A refusal ends the wait; a yes is followed by the `prey-state` that does. */
  function isRefusedSince(results: number): boolean {
    const result = view?.result;

    return result !== null && result !== undefined && result.count > results && !result.ok;
  }

  const refusedSlot = $derived(view?.result && !view.result.ok ? view.result.slot : null);

  $effect(() => {
    if (slotId && !preyViews.get(slotId)) preyViews.load(slotId);
    if (slotId && !huntLists.get(slotId)) huntLists.load(slotId);
  });

  $effect(() => {
    const timer = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(timer);
  });

  // A new `prey-state` or a click: "now" moves at once, not at the next tick.
  $effect(() => {
    if (view) now = Date.now();
  });

  function send(slot: number, action: (ownSlotId: string) => void): void {
    if (!slotId || !view?.prey || isPending) return;

    now = Date.now();
    sent = { slot, revision: view.prey.revision, results: view.result?.count ?? 0, at: now };
    action(slotId);
  }
</script>

{#if view?.prey}
  {@const prey = view.prey}
  <div class="flex flex-wrap items-center justify-between gap-2">
    <p class="text-ink-muted">Pick a monster in a slot to get a hunting boost against it.</p>
    <div class="ml-auto flex gap-2 font-bold tabular-nums">
      <span
        class="flex h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-gain"
        title="Prey wildcards"
      >
        <PreyCardIcon />{prey.wildcards} / {prey.wildcardMax}
      </span>
      <span
        class="flex h-8 items-center gap-1 rounded-full border border-line-strong px-3 text-gold"
        title="Your gold"
      >
        <GameIcon src={itemIconUrl(GOLD_COIN_ITEM_ID)} fallback={Coins} size={20} />
        {view.gold === null ? '—' : formatGoldAmount(view.gold)}
      </span>
    </div>
  </div>

  <div class="grid grid-cols-[repeat(auto-fit,minmax(min(21rem,100%),1fr))] gap-3">
    {#each prey.slots as _, index}
      <PreySlotCard
        {prey}
        {index}
        {hunts}
        {currentHunt}
        gold={view.gold}
        {now}
        {isPending}
        isBusy={isPending && sent?.slot === index}
        isRefused={refusedSlot === index}
        onPick={(candidate) => send(index, (id) => preyViews.pick(id, index, candidate))}
        onReroll={() => send(index, (id) => preyViews.reroll(id, index))}
      />
    {/each}
  </div>
{:else}
  <LoadingPanel {slotId} awaited="the prey slots" />
{/if}
