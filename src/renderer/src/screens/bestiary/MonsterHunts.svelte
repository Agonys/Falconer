<script lang="ts">
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import MonsterPanel from '@renderer/screens/hunt/detail/MonsterPanel.svelte';
  import { findMonsterHunts } from '@renderer/screens/prey/findMonsterHunts';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { openHunt } from './openHunt';

  interface Props {
    characterId: string;
    slotId: string;
    monsterName: string;
  }

  let { characterId, slotId, monsterName }: Props = $props();

  const hunts = $derived(ownViews.get(slotId, 'huntCatalog'));
  const found = $derived(hunts && findMonsterHunts(hunts, monsterName));

  // From main, for a window that loaded again: nothing is asked of the game.
  $effect(() => {
    if (!ownViews.get(slotId, 'huntCatalog')) ownViews.load(slotId, 'huntCatalog');
  });
</script>

<MonsterPanel title="Hunting spots">
  <ul
    class="grid min-h-0 grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] content-start gap-1 overflow-y-auto"
  >
    {#each found ?? [] as hunt (hunt.id)}
      <li>
        <button
          type="button"
          class="flex w-full items-center justify-between gap-2 rounded-md border border-line px-2 py-1 text-left text-xs hover:border-focus"
          title="Open {hunt.name} on the Hunt screen"
          onclick={() => openHunt(characterId, slotId, hunt.id)}
        >
          <span class="min-w-0 wrap-break-word">{hunt.name}</span>
          <ChevronRight size={14} class="flex-none text-ink-muted" aria-hidden="true" />
        </button>
      </li>
    {:else}
      <li class="col-span-full text-xs text-ink-muted">
        {found ? 'In no hunt of the game’s list.' : 'The game hasn’t sent the hunts yet.'}
      </li>
    {/each}
  </ul>
</MonsterPanel>
