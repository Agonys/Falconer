<script lang="ts">
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import { bestiarySort } from '@renderer/stores/bestiarySort.svelte';
  import type { BestiaryProgress } from '@shared/views/CharacterSheet';
  import BestiaryTile from './BestiaryTile.svelte';
  import CategoryMenu from './CategoryMenu.svelte';
  import { filterMonsters } from './filterMonsters';
  import { groupByTier } from './groupByTier';
  import type { BestiaryMonster } from './listBestiaryMonsters';
  import { sortBestiaryMonsters } from './sortBestiaryMonsters';
  import TierBadge from './TierBadge.svelte';

  interface Props {
    characterId: string;
    monsters: BestiaryMonster[];
    progress: BestiaryProgress | null;
  }

  let { characterId, monsters, progress }: Props = $props();

  const page = $derived(bestiaryPages.get(characterId));
  const shown = $derived(
    sortBestiaryMonsters(
      filterMonsters(monsters, page.category, page.query),
      bestiarySort.current,
    ),
  );
  const groups = $derived(bestiarySort.current.sortBy === 'tier' ? groupByTier(shown) : null);

  let scroller = $state<HTMLElement>();

  /** For a new order: its first monsters are at the top. */
  export function scrollToTop(): void {
    scroller?.scrollTo({ top: 0 });
  }

  // Back from a monster's details: the tiles are scrolled as they were left.
  function restoreScroll(node: HTMLElement): void {
    const top = bestiaryPages.tileScroll(characterId);
    // After the tiles are laid out.
    requestAnimationFrame(() => node.scrollTo({ top }));
  }

  function chooseCategory(category: string | null): void {
    bestiaryPages.change(characterId, { category });
    scrollToTop();
  }

  function open(monsterId: string): void {
    bestiaryPages.keepTileScroll(characterId, scroller?.scrollTop ?? 0);
    bestiaryPages.change(characterId, { monsterId });
  }
</script>

{#snippet tiles(listed: BestiaryMonster[], label: string)}
  <ul class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2" aria-label={label}>
    {#each listed as monster (monster.id)}
      <BestiaryTile {monster} onOpen={() => open(monster.id)} />
    {/each}
  </ul>
{/snippet}

<!-- The menu and the tiles fill the rest of the pane and scroll apart. -->
<div class="flex min-h-56 flex-1 gap-3 @max-[520px]:flex-col @max-[520px]:gap-2">
  <CategoryMenu
    {characterId}
    {monsters}
    {progress}
    onChoose={chooseCategory}
  />
  <div class="min-h-0 min-w-0 flex-1 overflow-y-auto" bind:this={scroller} use:restoreScroll>
    {#if groups && shown.length > 0}
      <div class="flex flex-col gap-4">
        {#each groups as group (group.tier)}
          <section class="flex flex-col gap-2">
            <h3 class="flex items-center gap-2 border-b border-line pb-1 text-sm font-bold">
              {#if group.tier > 0}
                <TierBadge tier={group.tier} />
                Tier {group.tier}
              {:else}
                No tier yet
              {/if}
              <span class="ml-auto text-xs text-ink-muted tabular-nums">
                {group.monsters.length}
              </span>
            </h3>
            {@render tiles(group.monsters, group.tier > 0 ? `Tier ${group.tier}` : 'No tier yet')}
          </section>
        {/each}
      </div>
    {:else if shown.length > 0}
      {@render tiles(shown, 'Monsters')}
    {:else}
      <p class="text-ink-muted" role="status">No monsters match.</p>
    {/if}
  </div>
</div>
