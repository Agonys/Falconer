<script lang="ts">
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import type { Bosstiary } from '@shared/views/Bosstiary';
  import { onDestroy } from 'svelte';
  import BossCard from './BossCard.svelte';
  import BossRow from './BossRow.svelte';
  import NotLoaded from './NotLoaded.svelte';
  import { rankBosses } from './rankBosses';

  interface Props {
    slotId: string;
    /** null: the game wasn't asked, or hasn't answered. */
    bosstiary: Bosstiary | null;
  }

  let { slotId, bosstiary }: Props = $props();

  /** The game answers a choice in some 200 ms; without an answer the old one is shown again. */
  const ANSWER_WAIT_MS = 5000;

  /** The choice sent and not answered yet: meanwhile no other goes out. */
  let sent = $state.raw<{ bossId: string; stars: number } | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const ranking = $derived(rankBosses(bosstiary?.bosses ?? []));
  const isAnswered = $derived(
    bosstiary?.bosses.some(({ id, defaultStars }) => id === sent?.bossId && defaultStars === sent.stars),
  );
  const pending = $derived(isAnswered ? null : sent);

  onDestroy(() => clearTimeout(timer));

  function choose(bossId: string, stars: number): void {
    if (pending) return;

    sent = { bossId, stars };
    clearTimeout(timer);
    timer = setTimeout(() => (sent = null), ANSWER_WAIT_MS);
    bestiaryPages.setBossDefault(slotId, bossId, stars);
  }

  function pendingStarsOf(bossId: string): number | null {
    return pending?.bossId === bossId ? pending.stars : null;
  }
</script>

{#if bosstiary}
  <p class="text-sm text-ink-muted">
    <strong class="text-ink tabular-nums">{bosstiary.points.toLocaleString('en-US')}</strong> boss points
    · <strong class="text-ink tabular-nums">{bosstiary.kills.toLocaleString('en-US')}</strong> boss kills
  </p>
  {#if ranking.top.length > 0}
    <ol
      class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-2"
      aria-label="Top bosses by kills"
    >
      {#each ranking.top as boss, index (boss.id)}
        <BossCard
          {boss}
          rank={index + 1}
          pendingStars={pendingStarsOf(boss.id)}
          isLocked={pending !== null}
          onChoose={(stars) => choose(boss.id, stars)}
        />
      {/each}
    </ol>
  {/if}
  <ul class="flex flex-col gap-1.5" aria-label="Other bosses">
    {#each ranking.others as boss (boss.id)}
      <BossRow
        {boss}
        pendingStars={pendingStarsOf(boss.id)}
        isLocked={pending !== null}
        onChoose={(stars) => choose(boss.id, stars)}
      />
    {/each}
  </ul>
{:else}
  <NotLoaded what="the bosses" isAsked={bestiaryPages.isAskedForBosses(slotId)} onLoad={() => bestiaryPages.loadBosses(slotId)} />
{/if}
