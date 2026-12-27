<script lang="ts">
  import NotLoaded from '@renderer/screens/bestiary/NotLoaded.svelte';
  import { adventurePages } from '@renderer/stores/adventurePages.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { DailyBosses } from '@shared/views/DailyBosses';
  import AdventureSubTabs from './AdventureSubTabs.svelte';
  import BoostedBoss from './BoostedBoss.svelte';
  import BossTile from './BossTile.svelte';
  import { describeBossState } from './describeBossState';

  interface Props {
    characterId: string;
    slotId: string;
    /** null until the game sent them. */
    daily: DailyBosses | null;
    now: number;
  }

  let { characterId, slotId, daily, now }: Props = $props();

  const boosted = $derived(daily?.boosted ?? null);
  const boostedBoss = $derived(daily?.bosses.find(({ id }) => id === boosted?.bossId));

  /** The player's click on "Bosstiary": the Bestiary screen's, one `bosstiary-request`. */
  function openBosstiary(): void {
    bestiaryPages.change(characterId, { tab: 'bosstiary' });
    workspace.openView(characterId, 'bestiary');
    bestiaryPages.loadBosses(slotId);
  }
</script>

<div class="flex flex-none items-center justify-between gap-2">
  <AdventureSubTabs {characterId} />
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
    <BoostedBoss
      boss={boostedBoss}
      remainingMs={boosted.endsAt - now}
      onSee={() => adventurePages.showBoss(characterId, boostedBoss.id)}
    />
  {/if}
  <ul
    class="grid flex-none grid-cols-[repeat(auto-fill,minmax(min(22rem,100%),1fr))] gap-2"
    aria-label="Daily bosses"
  >
    {#each daily.bosses as boss (boss.id)}
      <BossTile
        {boss}
        state={describeBossState(boss, now)}
        roomCount={daily.rooms[boss.id]?.length ?? 0}
        onOpen={() => adventurePages.showBoss(characterId, boss.id)}
      />
    {/each}
  </ul>
{:else}
  <NotLoaded
    what="the bosses"
    isAsked={adventurePages.isAskedForBosses(slotId)}
    onLoad={() => adventurePages.loadBosses(slotId)}
  />
{/if}
