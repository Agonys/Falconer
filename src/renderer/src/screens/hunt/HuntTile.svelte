<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import { pickTileMonsters } from './pickTileMonsters';

  interface Props {
    hunt: HuntSummary;
  }

  let { hunt }: Props = $props();

  const { shown, moreCount } = $derived(pickTileMonsters(hunt));
  const records = $derived(
    [
      { label: 'Solo', record: hunt.bests.solo },
      { label: 'Party', record: hunt.bests.party },
    ].flatMap(({ label, record }) => (record ? [{ label, ...record }] : [])),
  );
</script>

<li class="flex flex-col rounded-lg border border-line bg-surface-raised">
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

  <div class="flex min-h-14 flex-col justify-center gap-1 border-t border-line px-4 py-2 text-xs">
    {#each records as { label, experiencePerHour, balancePerHour } (label)}
      <p class="grid grid-cols-[3rem_1fr_1fr] gap-2 whitespace-nowrap">
        <span class="text-ink-muted">{label}</span>
        <span class="text-right">{formatCompactNumber(experiencePerHour)} XP/h</span>
        <span class={['text-right', balancePerHour < 0 ? 'text-loss' : 'text-gold']}>
          {formatCompactNumber(balancePerHour)} gp/h
        </span>
      </p>
    {:else}
      <p class="text-ink-muted">No record yet</p>
    {/each}
  </div>
</li>
