<script lang="ts">
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import BestiaryTile from './BestiaryTile.svelte';
  import CategoryMenu from './CategoryMenu.svelte';
  import { filterMonsters } from './filterMonsters';
  import type { BestiaryMonster } from './listBestiaryMonsters';

  interface Props {
    characterId: string;
    monsters: BestiaryMonster[];
  }

  let { characterId, monsters }: Props = $props();

  const page = $derived(bestiaryPages.get(characterId));
  const shown = $derived(filterMonsters(monsters, page.category, page.query));

  let scroller = $state<HTMLElement>();

  // Back from a monster's details: the tiles are scrolled as they were left.
  function restoreScroll(node: HTMLElement): void {
    const top = bestiaryPages.tileScroll(characterId);
    // After the tiles are laid out.
    requestAnimationFrame(() => node.scrollTo({ top }));
  }

  function chooseCategory(category: string | null): void {
    bestiaryPages.change(characterId, { category });
    scroller?.scrollTo({ top: 0 });
  }

  function open(monsterId: string): void {
    bestiaryPages.keepTileScroll(characterId, scroller?.scrollTop ?? 0);
    bestiaryPages.change(characterId, { monsterId });
  }
</script>

<!-- The menu and the tiles fill the rest of the pane and scroll apart. -->
<div class="flex min-h-56 flex-1 gap-3 @max-[520px]:flex-col @max-[520px]:gap-2">
  <CategoryMenu {characterId} {monsters} onChoose={chooseCategory} />
  <div class="min-h-0 min-w-0 flex-1 overflow-y-auto" bind:this={scroller} use:restoreScroll>
    {#if shown.length > 0}
      <ul
        class="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2"
        aria-label="Monsters"
      >
        {#each shown as monster (monster.id)}
          <BestiaryTile {monster} onOpen={() => open(monster.id)} />
        {/each}
      </ul>
    {:else}
      <p class="text-ink-muted" role="status">No monsters match.</p>
    {/if}
  </div>
</div>
