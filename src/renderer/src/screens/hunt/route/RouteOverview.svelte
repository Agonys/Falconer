<script lang="ts">
  import type { RouteTimes } from './listRouteTimes';
  import { type RouteProgress, stateOfStop } from './readRouteProgress';

  interface Props {
    times: RouteTimes;
    progress: RouteProgress | null;
  }

  let { times, progress }: Props = $props();

  /** Out of a segment, from 0 to 100. */
  function filled(index: number): number {
    if (!progress) return 0;

    const state = stateOfStop(index, progress.currentIndex);
    if (state !== 'current') return state === 'done' ? 100 : 0;

    return (progress.current.done ?? 0) * 100;
  }
</script>

<div class="flex flex-col gap-1.5 rounded-lg border border-line bg-surface-raised p-2.5">
  <p class="flex flex-wrap justify-between gap-x-2 text-sm">
    <span class="font-bold uppercase">Overview</span>
    <span class="text-ink-muted">
      {times.roundMs === null ? 'Equal until every lap is measured' : 'Width = share of the time'}
    </span>
  </p>
  <!-- The list under it says the same in words. -->
  <div class="flex gap-0.5" aria-hidden="true">
    {#each times.stops as { huntId, lapMs, share }, index (huntId)}
      {@const isCurrent = index === progress?.currentIndex}
      <div class="flex min-w-4 basis-0 flex-col items-center gap-0.5" style:flex-grow={share ?? 0.1}>
        <span
          class={[
            'h-6 w-full overflow-hidden rounded-sm border',
            isCurrent ? 'border-gain' : 'border-line-strong',
            lapMs === null && 'border-dashed',
          ]}
        >
          <span
            class={['block h-full', isCurrent ? 'bg-gain' : 'bg-gain/60']}
            style:width="{filled(index)}%"
          ></span>
        </span>
        <span class={['text-xs tabular-nums', isCurrent ? 'font-bold text-gain' : 'text-ink-muted']}>
          {index + 1}
        </span>
      </div>
    {/each}
  </div>
</div>
