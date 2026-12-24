<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import { showMonsterEntry } from '@renderer/screens/bestiary/showMonsterEntry';
  import LootPreset from '@renderer/screens/hunt/loot/LootPreset.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import DifficultyTabs from './DifficultyTabs.svelte';
  import HuntActionButton from './HuntActionButton.svelte';
  import HuntMonsterCard from './HuntMonsterCard.svelte';
  import HuntRecordCards from './HuntRecordCards.svelte';
  import ResistanceLegend from './ResistanceLegend.svelte';
  import { NEXT_RESISTANCE_SORT, type ResistanceSort } from './sortDamageTaken';

  interface Props {
    characterId: string;
    slotId: string;
    hunt: HuntSummary;
    onBack: () => void;
  }

  let { characterId, slotId, hunt, onBack }: Props = $props();

  let chosenTier = $state(0);
  /** One order for every monster's card. */
  let resistanceSort = $state<ResistanceSort>('vulnerable-first');
  const tier = $derived(hunt.tiers[chosenTier] ?? hunt.tiers[0]);
  const loot = $derived(tier?.loot ?? hunt.loot);

  /** null: no bestiary entry. Until the Cyclopedia comes, any monster with an id may have one. */
  function bestiaryOpener(monsterId: string | null): (() => void) | null {
    if (!monsterId || (cyclopedia.all && !cyclopedia.all.monsters[monsterId])) return null;

    return () => showMonsterEntry(characterId, slotId, monsterId);
  }

  // Opens at its top, whatever the list was scrolled to.
  function scrollToTop(node: HTMLElement): void {
    node.closest('[data-screen-scroll]')?.scrollTo({ top: 0 });
  }
</script>

<article class="flex flex-col gap-4" use:scrollToTop>
  <header class="flex flex-col gap-4">
    <nav class="flex items-center gap-2 text-sm" aria-label="Breadcrumb">
      <button
        type="button"
        class="flex items-center gap-1.5 text-ink-muted hover:text-ink"
        onclick={onBack}
      >
        <ArrowLeft size={14} aria-hidden="true" />All hunts
      </button>
      <span class="text-ink-muted" aria-hidden="true">/</span>
      <span class="min-w-0 truncate" aria-current="page">{hunt.name}</span>
    </nav>

    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div class="flex min-w-0 flex-[1_1_20rem] flex-col gap-1.5">
        <h4 class="text-2xl font-bold wrap-break-word">{hunt.name}</h4>
        {#if hunt.description}
          <p class="max-w-2xl text-base text-ink-muted">{hunt.description}</p>
        {/if}
      </div>
      <HuntRecordCards bests={hunt.bests} />
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      {#if hunt.tiers.length > 0}
        <DifficultyTabs
          tiers={hunt.tiers}
          chosenIndex={tier === hunt.tiers[chosenTier] ? chosenTier : 0}
          onChoose={(index) => (chosenTier = index)}
        />
      {/if}
      <HuntActionButton {slotId} {hunt} tier={tier?.index ?? 0} />
    </div>
  </header>

  <section class="mt-2 flex flex-col gap-2" aria-label="Monsters">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h5 class="text-xs font-bold text-ink-muted uppercase">
        Monsters <span class="ml-1 opacity-60">{hunt.monsters.length}</span>
      </h5>
      <ResistanceLegend />
    </div>
    {#if !cyclopedia.all}
      <p class="text-xs text-ink-muted" role="status">
        {cyclopedia.isAsked(slotId)
          ? 'Asked the game for the monsters’ statistics…'
          : 'No statistics yet: they need the character in the game. Open the hunt again.'}
      </p>
    {/if}
    <ul class="grid grid-cols-[repeat(auto-fill,minmax(max(min(100%,26rem),(100%-2rem)/5),1fr))] gap-2">
      {#each hunt.monsters as monster, index (index)}
        <HuntMonsterCard
          {monster}
          stats={cyclopedia.all?.monsters[monster.bestiaryId ?? ''] ?? null}
          absentFrom={tier && !tier.monsterIndexes.includes(index) ? tier.name : null}
          {resistanceSort}
          onSortResistances={() => (resistanceSort = NEXT_RESISTANCE_SORT[resistanceSort])}
          onOpenBestiary={bestiaryOpener(monster.bestiaryId)}
        />
      {/each}
    </ul>
  </section>

  <section class="flex flex-col gap-2" aria-label="Possible loot">
    <h5 class="text-xs font-bold text-ink-muted uppercase">
      Possible loot{tier ? ` · ${tier.name}` : ''}
    </h5>
    <LootPreset {slotId} {hunt} {loot} />
  </section>
</article>
