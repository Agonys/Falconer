<script lang="ts">
  import ExpeditionCard from '@renderer/screens/character/ExpeditionCard.svelte';
  import {
    countPaidPoints,
    isExpeditionDone,
    THRESHOLDS,
  } from '@renderer/screens/character/expeditionThresholds';
  import { CARD } from '@renderer/screens/guild/classes';
  import { formatTier } from '@renderer/screens/guild/formatTier';
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import type { GuildExpeditionsView } from '@shared/views/Expeditions';

  interface Props {
    expeditions: GuildExpeditionsView | null;
    now: number;
  }

  let { expeditions, now }: Props = $props();

  const TOTAL_POINTS = THRESHOLDS.reduce((sum, { points }) => sum + points, 0);

  const assignments = $derived(expeditions?.assignments ?? []);
  const doneCount = $derived(assignments.filter(isExpeditionDone).length);
</script>

<!-- Side by side over the altars; stacked once it is a column of its own beside them. -->
<section
  class="flex flex-col gap-2 {CARD} @min-[820px]:col-span-2 @min-[1280px]:col-span-1"
  aria-label="Expeditions"
>
  <header class="flex flex-wrap items-baseline justify-between gap-x-2">
    <h5 class="text-sm font-bold" title="Every member's kills count, from any world">
      Expeditions
    </h5>
    {#if expeditions && assignments.length > 0}
      <span class="text-xs text-ink-muted tabular-nums">
        {doneCount} of {assignments.length} done · new ones in {formatFreeIn(
          expeditions.endsAt - now,
        )}
      </span>
    {/if}
  </header>
  <div
    class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-start gap-x-5 gap-y-3 @min-[1280px]:grid-cols-1"
  >
    {#each assignments as expedition (expedition.familyId)}
      <ul class="min-w-0">
        <ExpeditionCard {expedition} />
        <li class="mt-1.5 flex justify-between gap-2 text-xs text-ink-muted tabular-nums">
          <span>Tier {formatTier(expedition.tier)}</span>
          <span class={isExpeditionDone(expedition) ? 'text-gain' : ''}>
            {countPaidPoints(expedition)} / {TOTAL_POINTS} guild points
          </span>
        </li>
      </ul>
    {:else}
      <p class="text-xs text-ink-muted">The guild has no expeditions right now.</p>
    {/each}
  </div>
</section>
