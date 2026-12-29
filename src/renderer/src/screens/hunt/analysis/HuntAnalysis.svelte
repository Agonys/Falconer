<script lang="ts">
  import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { huntAnalyses } from '@renderer/stores/huntAnalyses.svelte';
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import type { Character } from '@renderer/types/character';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import HuntChart from './HuntChart.svelte';
  import HuntRanking from './HuntRanking.svelte';
  import HuntSummaryPanel from './HuntSummaryPanel.svelte';
  import { listRecordedHunts, rankHunts } from './rankHunts';
  import { readHuntMode } from './readHuntMode';

  interface Props {
    character: Character;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { character, slotId, hunts }: Props = $props();

  const RANKINGS = [
    { title: 'Profit gp/h', measure: 'balancePerHour' },
    { title: 'XP/h', measure: 'experiencePerHour' },
  ] as const;

  const characterId = $derived(character.id);
  const mode = $derived(readHuntMode(characterId));
  const recorded = $derived(listRecordedHunts(hunts, mode));
  const matching = $derived(filterHunts(hunts, huntSearches.get(character.id)));
  const shownIds = $derived(new Set(matching.map((hunt) => hunt.id)));
  const shown = $derived(recorded.filter((hunt) => shownIds.has(hunt.id)));
  // Until the player picks one, the most profitable is shown.
  const pickedId = $derived(huntAnalyses.get(character.id).selectedId);
  const selectedId = $derived(
    pickedId ??
      rankHunts(recorded, 'balancePerHour')[0]?.id ??
      null,
  );
  const selected = $derived(hunts.find((hunt) => hunt.id === selectedId));
  /** The hunt under the pointer in one ranking, marked in the other too. */
  let hoveredId = $state<string | null>(null);

  // Leaving the analysis (not for a hunt’s details) drops the Solo/Party click.
  $effect(() => {
    const left = characterId;

    return () => {
      if (!huntPages.openHunt(left)) huntAnalyses.forgetMode(left);
    };
  });

  let scroller: Element | null = null;

  // Back from a hunt's details or from the list: scrolled as it was left.
  function restoreScroll(node: HTMLElement): void {
    scroller = node.closest('[data-screen-scroll]');
    const top = huntAnalyses.scroll(character.id);
    // After it is laid out.
    requestAnimationFrame(() => scroller?.scrollTo({ top }));
  }

  // A click of the player: the monsters' XP is asked for, if nothing told it yet.
  function select(huntId: string): void {
    huntAnalyses.change(character.id, { selectedId: huntId });
    cyclopedia.request(slotId);
  }

  function openSelected(): void {
    if (!selected) return;

    huntAnalyses.keepScroll(character.id, scroller?.scrollTop ?? 0);
    huntPages.open(character.id, slotId, selected.id);
  }
</script>

<div class="@container" use:restoreScroll>
  <!--
    Wide: the selected hunt left of the rankings and chart; else under them, so picking a hunt,
    whose panel changes height, moves nothing above it.
  -->
  <div class="grid items-start gap-4 @min-[56rem]:grid-cols-[22rem_minmax(0,1fr)]">
    <div class="flex min-w-0 flex-col gap-4">
      {#if shown.length > 0}
        <div class="grid gap-3 @min-[30rem]:grid-cols-2">
          {#each RANKINGS as { title, measure } (measure)}
            <HuntRanking
              {title}
              hunts={rankHunts(recorded, measure)}
              {shownIds}
              {measure}
              {selectedId}
              {pickedId}
              {hoveredId}
              onSelect={select}
              onHover={(huntId) => (hoveredId = huntId)}
            />
          {/each}
        </div>
        <HuntChart hunts={shown} {selectedId} onSelect={select} />
      {:else}
        <p class="text-ink-muted" role="status">
          {recorded.length > 0 ? 'No hunts match.' : `No ${mode} records yet.`}
        </p>
      {/if}
    </div>

    {#if selected}
      <div class="min-w-0 @min-[56rem]:order-first">
        <HuntSummaryPanel hunt={selected} {mode} onOpen={openSelected} />
      </div>
    {/if}
  </div>
</div>
