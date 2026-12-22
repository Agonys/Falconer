<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import Star from '@lucide/svelte/icons/star';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import HuntRecords from './HuntRecords.svelte';
  import { pickTileMonsters } from './pickTileMonsters';

  interface Props {
    hunt: HuntSummary;
    onOpen: () => void;
    isFavorite: boolean;
    /** null: the star can't be clicked (the list not said yet, or not in the game). */
    onToggleFavorite: (() => void) | null;
  }

  let { hunt, onOpen, isFavorite, onToggleFavorite }: Props = $props();

  const { shown, moreCount } = $derived(pickTileMonsters(hunt));
  const starLabel = $derived(
    `${isFavorite ? 'Remove' : 'Add'} ${hunt.name} ${isFavorite ? 'from' : 'to'} favourites`,
  );
</script>

<li class="relative flex">
  <button
    type="button"
    class="flex w-full flex-col rounded-lg border border-line bg-surface-raised hover:border-focus"
    onclick={onOpen}
  >
  <div class="flex flex-1 flex-col items-center gap-3 p-4 text-center">
    <h4 class="px-6 text-sm font-bold wrap-break-word">{hunt.name}</h4>
    <div class="flex flex-1 items-center justify-center gap-2">
      {#each shown as monster, index (index)}
        <span class="flex" title={monster.name}>
          <GameIcon
            src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
            fallback={Skull}
            size={64}
          />
        </span>
      {/each}
      {#if moreCount > 0}
        <span
          class="rounded-full border border-line-strong px-1.5 py-0.5 text-[11px] text-ink-muted"
          title="{moreCount} more monsters"
        >
          +{moreCount}
        </span>
      {/if}
    </div>
  </div>

  <div class="flex min-h-14 flex-col justify-center border-t border-line px-4 py-2 text-left">
    <HuntRecords bests={hunt.bests} />
  </div>
  </button>
  <!-- Over the tile, not in it: a button can't hold another. -->
  <button
    type="button"
    class="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md enabled:hover:bg-surface {isFavorite
      ? 'text-focus'
      : 'text-ink-muted disabled:opacity-40'}"
    aria-label={starLabel}
    aria-pressed={isFavorite}
    title={starLabel}
    disabled={!onToggleFavorite}
    onclick={onToggleFavorite}
  >
    <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
  </button>
</li>
