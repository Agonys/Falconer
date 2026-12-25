<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import Skull from '@lucide/svelte/icons/skull';
  import Star from '@lucide/svelte/icons/star';
  import Swords from '@lucide/svelte/icons/swords';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import MonsterPanel from '@renderer/screens/hunt/detail/MonsterPanel.svelte';
  import LootBands from '@renderer/screens/hunt/loot/LootBands.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { MAX_TRACKED_MONSTERS } from '@shared/workspace/TrackedMonsters';
  import { describeUnlock } from './describeUnlock';
  import type { BestiaryMonster } from './listBestiaryMonsters';
  import { listBestiaryStages } from './listBestiaryStages';
  import MonsterHunts from './MonsterHunts.svelte';
  import ResistanceBars from './ResistanceBars.svelte';
  import StageCard from './StageCard.svelte';
  import StageProgress from './StageProgress.svelte';
  import { showMonsterHunts } from './showMonsterHunts';
  import TierBadge from './TierBadge.svelte';

  interface Props {
    characterId: string;
    characterName: string;
    slotId: string;
    monster: BestiaryMonster;
    onBack: () => void;
  }

  let { characterId, characterName, slotId, monster, onBack }: Props = $props();

  const BUTTON_CLASS =
    'flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-xs hover:border-focus disabled:opacity-50';
  const PANEL_CLASS = 'rounded-lg border border-line bg-surface-raised p-2.5';

  const { stats, entry } = $derived(monster);
  const stages = $derived(listBestiaryStages(entry, stats.killsRequired));
  const tracked = $derived(workspace.trackedMonsters[characterName] ?? []);
  const isTracked = $derived(tracked.some(({ id }) => id === monster.id));
  const isFull = $derived(!isTracked && tracked.length >= MAX_TRACKED_MONSTERS);
  const killsLeft = $derived(entry.size - entry.progress);
  const sheet = $derived(characterSheets.get(slotId));
  const unlock = $derived(describeUnlock(monster, sheet, bestiaryPages.unlockOf(slotId)));
  const coreStats = $derived([
    { label: 'Hit points', value: stats.maxHealth.toLocaleString('en-US') },
    { label: 'Experience', value: stats.experience.toLocaleString('en-US') },
    { label: 'Melee', value: `${stats.attack.min}–${stats.attack.max}` },
    { label: 'Attack speed', value: `${(stats.attack.intervalMs / 1000).toFixed(1)} s` },
    { label: 'Speed', value: stats.speed.toLocaleString('en-US') },
  ]);

  // Opens at its top, whatever the pane was scrolled to.
  function scrollToTop(node: HTMLElement): void {
    node.closest('[data-screen-scroll]')?.scrollTo({ top: 0 });
  }

  function unlockStage(): void {
    const answersBefore = sheet?.bestiary?.unlockAnswer?.count ?? 0;
    bestiaryPages.unlockStage(slotId, monster.id, answersBefore);
  }

  // Only ours, as the Character screen's Bestiary window: nothing is sent to the game.
  function toggleTracked(): void {
    if (isTracked) {
      workspace.untrackMonster(characterName, monster.id);
      return;
    }

    const { name, outfitId, outfitColors } = stats;
    workspace.trackMonster(characterName, { id: monster.id, name, outfitId, outfitColors });
  }
</script>

<div class="flex flex-wrap items-center gap-2" use:scrollToTop>
  <button type="button" class={BUTTON_CLASS} onclick={onBack}>
    <ArrowLeft size={14} aria-hidden="true" />All monsters
  </button>
  <div class="ml-auto flex gap-2">
    <button type="button" class={BUTTON_CLASS} onclick={() => showMonsterHunts(characterId, stats.name)}>
      <Swords size={14} aria-hidden="true" />View hunts
    </button>
    <button
      type="button"
      class={BUTTON_CLASS}
      aria-pressed={isTracked}
      disabled={isFull}
      title={isFull
        ? `${MAX_TRACKED_MONSTERS} monsters are tracked: remove one first`
        : 'Shown in the Character screen’s Bestiary window'}
      onclick={toggleTracked}
    >
      <Star size={14} class={isTracked ? 'fill-current text-focus' : ''} aria-hidden="true" />
      {isTracked ? 'Tracked' : 'Track'}
    </button>
  </div>
</div>

<section class={['flex flex-wrap items-center gap-4', PANEL_CLASS]} aria-label={stats.name}>
  <div class="rounded-lg border border-line-strong bg-surface-sunken p-1.5">
    <GameIcon
      src={outfitIconUrl(stats.outfitId, stats.outfitColors ?? undefined)}
      fallback={Skull}
      size={96}
    />
  </div>
  <div class="flex min-w-48 flex-1 flex-col gap-1">
    <h4 class="flex items-center gap-2 text-lg font-bold">
      {stats.name}<TierBadge tier={entry.tier} />
    </h4>
    <p class="text-xs tracking-wide text-focus uppercase">{stats.bestiaryClass}</p>
    <p class="text-sm">
      <strong class="tabular-nums">{monster.kills.toLocaleString('en-US')}</strong>
      <span class="text-ink-muted">total kills</span>
    </p>
    <StageProgress {entry} />
    <p class="text-xs text-ink-muted">
      {entry.isReady
        ? `Stage ${entry.tier + 1} is complete: unlock it below.`
        : `${killsLeft.toLocaleString('en-US')} more ${killsLeft === 1 ? 'kill' : 'kills'} for stage ${entry.tier + 1}`}
    </p>
  </div>
</section>

<ul class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2" aria-label="Stages">
  {#each stages as stage (stage.number)}
    <StageCard
      {stage}
      unlock={stage.state === 'ready' ? unlock : null}
      onUnlock={unlockStage}
    />
  {/each}
</ul>

<!--
  One row: core stats, resistances, hunting spots. The first two set its height and the hunts scroll
  in it; in a narrow pane the hunts take a row of their own.
-->
<div
  class="grid grid-cols-2 gap-2 @min-[600px]:grid-cols-[9rem_minmax(0,1fr)_minmax(10rem,1fr)] @min-[760px]:grid-cols-[11rem_minmax(0,24rem)_minmax(11rem,1fr)]"
>
  <div class={PANEL_CLASS}>
    <MonsterPanel title="Core stats">
      <dl class="flex flex-col gap-0.5 text-xs">
        {#each coreStats as { label, value } (label)}
          <div class="flex justify-between gap-2">
            <dt>{label}</dt>
            <dd class="font-bold tabular-nums">{value}</dd>
          </div>
        {/each}
      </dl>
    </MonsterPanel>
  </div>
  <div class={PANEL_CLASS}>
    <MonsterPanel title="Resistances">
      <ResistanceBars elements={stats.elements} />
    </MonsterPanel>
  </div>
  <div class={['relative col-span-full @min-[600px]:col-span-1', PANEL_CLASS]}>
    <div
      class="flex max-h-32 flex-col *:min-h-0 @min-[600px]:absolute @min-[600px]:inset-2.5 @min-[600px]:max-h-none"
    >
      <MonsterHunts {characterId} {slotId} monsterName={stats.name} />
    </div>
  </div>
</div>

<div class={PANEL_CLASS}>
  <MonsterPanel title="Loot table">
    <LootBands loot={stats.drops} />
  </MonsterPanel>
</div>
