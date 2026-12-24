<script lang="ts">
  import NotLoaded from '@renderer/screens/bestiary/NotLoaded.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { characterSheets } from '@renderer/stores/characterSheets.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { onDestroy } from 'svelte';
  import BoostedBoss from './BoostedBoss.svelte';
  import BossTile from './BossTile.svelte';
  import { describeBossState } from './describeBossState';

  interface Props {
    characterId: string;
    slotId: string;
  }

  let { characterId, slotId }: Props = $props();

  const CLOCK_MS = 1000;

  let now = $state(Date.now());
  const clock = setInterval(() => (now = Date.now()), CLOCK_MS);
  onDestroy(() => clearInterval(clock));

  const daily = $derived(characterSheets.get(slotId)?.dailyBosses ?? null);
  const boosted = $derived(daily?.boosted ?? null);
  const boostedBoss = $derived(daily?.bosses.find(({ id }) => id === boosted?.bossId));

  // For a window that loaded again; the game is asked only by a click.
  $effect(() => {
    if (!characterSheets.get(slotId)) characterSheets.load(slotId);
  });

  /** The player's click on "Bosstiary": the Bestiary screen's, one `bosstiary-request`. */
  function openBosstiary(): void {
    bestiaryPages.change(characterId, { tab: 'bosstiary' });
    workspace.openView(characterId, 'bestiary');
    bestiaryPages.loadBosses(slotId);
  }
</script>

<div class="flex flex-none items-center justify-between gap-2">
  <h4 class="font-bold">Daily bosses</h4>
  <button
    type="button"
    class="h-8 rounded-md border border-line-strong bg-surface px-3 text-xs hover:border-focus"
    onclick={openBosstiary}
  >
    Bosstiary
  </button>
</div>

{#if daily}
  {#if boosted && boostedBoss && boosted.endsAt > now}
    <BoostedBoss boss={boostedBoss} remainingMs={boosted.endsAt - now} />
  {/if}
  <ul
    class="grid flex-none grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2"
    aria-label="Daily bosses"
  >
    {#each daily.bosses as boss (boss.id)}
      <BossTile {boss} state={describeBossState(boss, now)} roomCount={daily.rooms[boss.id] ?? 0} />
    {/each}
  </ul>
{:else}
  <NotLoaded
    what="the bosses"
    isAsked={adventurePages.isAskedForBosses(slotId)}
    onLoad={() => adventurePages.loadBosses(slotId)}
  />
{/if}
