<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import type { Expedition } from '@shared/views/Expeditions';

  interface Props {
    expedition: Expedition;
  }

  let { expedition }: Props = $props();

  /** Where on the bar the game pays guild points, and how many. */
  const THRESHOLDS = [
    { fraction: 0.25, points: 1 },
    { fraction: 0.5, points: 1 },
    { fraction: 1, points: 3 },
  ];
  const MONSTER_PX = 32;

  const percent = $derived(
    expedition.quota > 0 ? Math.min(100, (expedition.progress / expedition.quota) * 100) : 0,
  );
  const isDone = $derived(expedition.milestonesPaid >= THRESHOLDS.length);
</script>

<li class="flex flex-col gap-1.5">
  <div class="flex items-baseline justify-between gap-2 text-xs">
    <h5 class="min-w-0 truncate font-bold">{expedition.label}</h5>
    <span class={['flex-none tabular-nums', isDone ? 'text-ink' : 'text-ink-muted']}>
      {expedition.progress.toLocaleString('en-US')} / {expedition.quota.toLocaleString('en-US')}
    </span>
  </div>
  <ul class="flex flex-wrap items-end gap-1">
    {#each expedition.monsters as { name, look } (name)}
      <li class="flex items-center" title={name}>
        {#if look}
          <GameIcon
            src={outfitIconUrl(look.outfitId, look.colors ?? undefined)}
            fallback={Skull}
            size={MONSTER_PX}
          />
        {:else}
          <span class="rounded-md border border-line px-1.5 py-0.5 text-xs text-ink-muted">
            {name}
          </span>
        {/if}
      </li>
    {/each}
  </ul>
  <div
    class="relative mr-1 h-2 rounded-full bg-line"
    role="progressbar"
    aria-label="Kill {expedition.label}"
    aria-valuemin="0"
    aria-valuemax={expedition.quota}
    aria-valuenow={Math.min(expedition.progress, expedition.quota)}
  >
    <div class="h-full rounded-full bg-focus" style:width="{percent}%"></div>
    {#each THRESHOLDS as { fraction, points }, index (fraction)}
      <span
        class={[
          'absolute top-1/2 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full',
          index < expedition.milestonesPaid ? 'bg-ink' : 'bg-line-strong',
        ]}
        style:left="{fraction * 100}%"
        title="{fraction * 100}% pays {points} guild {points === 1 ? 'point' : 'points'}"
      ></span>
    {/each}
  </div>
</li>
