<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import type { SheetMonster } from '@shared/views/CharacterSheet';
  import BestiaryRow from './BestiaryRow.svelte';
  import type { BestiaryStage } from './bestiaryStage';

  interface Props {
    monsters: SheetMonster[];
    isOpen: boolean;
    onToggle: () => void;
    /** Under "Static layout": the list scrolls rather than push what's under it further. */
    isHeightCapped: boolean;
    stageOf: (monsterId: string) => BestiaryStage | null;
    openerOf: (monsterId: string) => (() => void) | null;
  }

  let { monsters, isOpen, onToggle, isHeightCapped, stageOf, openerOf }: Props = $props();

  /** Those with their first stage unlocked, as the game counts them. */
  const completed = $derived(monsters.filter(({ id }) => (stageOf(id)?.tier ?? 0) >= 1).length);
  const Chevron = $derived(isOpen ? ChevronDown : ChevronRight);
</script>

<section class="flex flex-col gap-2" aria-label="Route bestiary">
  <button
    type="button"
    class="flex cursor-pointer items-center gap-1 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase hover:text-ink"
    aria-expanded={isOpen}
    title="The bestiary of the route's other hunts"
    onclick={onToggle}
  >
    <Chevron size={13} aria-hidden="true" />
    <span class="flex-1 text-left">Route bestiary</span>
    <span>{completed} / {monsters.length}</span>
  </button>
  {#if isOpen}
    <ul class={['flex flex-col gap-2', isHeightCapped && 'max-h-48 overflow-y-auto']}>
      {#each monsters as monster (monster.id)}
        <BestiaryRow
          {monster}
          stage={stageOf(monster.id)}
          fillsIn={null}
          onOpenBestiary={openerOf(monster.id)}
        />
      {/each}
    </ul>
  {/if}
</section>
