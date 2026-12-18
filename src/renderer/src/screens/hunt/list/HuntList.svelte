<script lang="ts">
  import { huntPages } from '@renderer/stores/huntPages.svelte';
  import { huntSearches } from '@renderer/stores/huntSearches.svelte';
  import type { Character } from '@renderer/types/character';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import { filterHunts } from './filterHunts';
  import HuntTile from './HuntTile.svelte';

  interface Props {
    character: Character;
    slotId: string;
    hunts: HuntSummary[];
  }

  let { character, slotId, hunts }: Props = $props();

  const matches = $derived(filterHunts(hunts, huntSearches.get(character.id)));

  let scroller: Element | null = null;

  // Back from a hunt's details or from Analysis: the list is scrolled as it was left.
  function restoreScroll(node: HTMLElement): void {
    scroller = node.closest('[data-screen-scroll]');
    const top = huntPages.listScroll(character.id);
    // After the list is laid out.
    requestAnimationFrame(() => scroller?.scrollTo({ top }));
  }

  function openHunt(huntId: string): void {
    huntPages.keepListScroll(character.id, scroller?.scrollTop ?? 0);
    huntPages.open(character.id, slotId, huntId);
  }
</script>

{#if matches.length > 0}
  <ul
    class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3"
    aria-label="Hunts"
    use:restoreScroll
  >
    {#each matches as hunt (hunt.id)}
      <HuntTile {hunt} onOpen={() => openHunt(hunt.id)} />
    {/each}
  </ul>
{:else}
  <p class="text-ink-muted" role="status">No hunts match.</p>
{/if}
