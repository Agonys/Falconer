<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import type { KillSummary } from './overviewModel';

  interface Props {
    kills: KillSummary;
  }

  let { kills }: Props = $props();

  function rate(perHour: number | null): string {
    return perHour === null ? '—/h' : `${formatCompactNumber(Math.round(perHour))}/h`;
  }
</script>

<!-- The party's kills this hunt: a row per species, its share of all as a bar. -->
<section
  class="flex min-w-0 flex-col gap-2 rounded-md border border-line bg-surface-raised p-2.5 h-full"
  aria-label="Kills this hunt"
>
  <header class="flex items-baseline justify-between gap-2">
    <h4 class="text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">Kills ({kills.rows.length} species)</h4>
    {#if kills.total > 0}
      <span class="truncate font-mono text-[11px] text-ink-muted">
        <span class="text-sm font-bold text-ink">{kills.total.toLocaleString('en-US')}</span>
        total · {rate(kills.perHour)}
      </span>
    {/if}
  </header>

  {#if kills.rows.length === 0}
    <p class="text-xs text-ink-muted">None counted yet in this hunt.</p>
  {:else}
    <ul class="max-h-32 overflow-y-auto pr-1">
      {#each kills.rows as kill (kill.species)}
        <li class="flex items-center gap-2 border-t mt-1 first:mt-0 border-line py-1.5 first:border-t-0">
          <GameIcon
            src={kill.look ? outfitIconUrl(kill.look.outfitId, kill.look.outfitColors ?? undefined) : null}
            fallback={Skull}
            size={48}
          />
          <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate text-xs">{kill.name}</span>
            <span class="truncate font-mono text-[11px] text-ink-muted mb-0.5">
              {rate(kill.perHour)} · {Math.round(kill.percent)}% of kills
            </span>
            <span class="h-1 overflow-hidden rounded-full bg-line-strong" aria-hidden="true">
              <span
                class="block h-full bg-focus transition-[width] duration-700 ease-out"
                style:width="{kill.percent}%"
              ></span>
            </span>
          </span>
          <span class="min-w-9 flex-none text-right font-mono text-sm font-bold">
            {kill.count.toLocaleString('en-US')}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</section>
