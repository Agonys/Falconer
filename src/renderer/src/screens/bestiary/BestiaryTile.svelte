<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { BestiaryMonster } from './listBestiaryMonsters';
  import StageProgress from './StageProgress.svelte';
  import TierBadge from './TierBadge.svelte';

  interface Props {
    monster: BestiaryMonster;
    onOpen: () => void;
  }

  let { monster, onOpen }: Props = $props();

  const { stats, entry } = $derived(monster);
</script>

<li class="flex">
  <button
    type="button"
    class="relative flex w-full min-w-0 flex-col items-center gap-1 rounded-lg border border-line bg-surface-raised p-2 text-center hover:border-line-strong"
    onclick={onOpen}
  >
    <span class="w-full truncate text-sm font-bold" title={stats.name}>{stats.name}</span>
    <GameIcon
      src={outfitIconUrl(stats.outfitId, stats.outfitColors ?? undefined)}
      fallback={Skull}
      size={64}
    />
    {#if entry.tier > 0}
      <span class="absolute top-8 right-2"><TierBadge tier={entry.tier} /></span>
    {/if}
    <StageProgress {entry} />
  </button>
</li>
