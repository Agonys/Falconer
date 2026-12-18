<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import HuntRecords from './HuntRecords.svelte';
  import { pickTileMonsters } from './pickTileMonsters';

  interface Props {
    hunt: HuntSummary;
    onOpen: () => void;
  }

  let { hunt, onOpen }: Props = $props();

  const { shown, moreCount } = $derived(pickTileMonsters(hunt));
</script>

<li class="flex">
  <button
    type="button"
    class="flex w-full flex-col rounded-lg border border-line bg-surface-raised hover:border-focus"
    onclick={onOpen}
  >
  <div class="flex flex-1 flex-col items-center gap-3 p-4 text-center">
    <h4 class="text-sm font-bold wrap-break-word">{hunt.name}</h4>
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
</li>
