<script lang="ts">
  import Repeat from '@lucide/svelte/icons/repeat';
  import { formatClockTime } from './formatClockTime';
  import type { RouteTimes } from './listRouteTimes';
  import RouteProgressionRow from './RouteProgressionRow.svelte';
  import { type RouteProgress, stateOfStop } from './readRouteProgress';

  interface Props {
    times: RouteTimes;
    progress: RouteProgress | null;
  }

  let { times, progress }: Props = $props();

  /** Into the loop, of the whole loop. */
  const loopTime = $derived(
    [progress?.elapsedMs, times.roundMs]
      .map((ms) => (ms === null || ms === undefined ? '—' : formatClockTime(ms)))
      .join(' / '),
  );
</script>

<div class="flex min-w-0 flex-col gap-1">
  <div class="rounded-lg border border-line bg-surface-raised">
    <p class="flex flex-wrap justify-between gap-x-2 border-b border-line px-2.5 py-1.5">
      <span class="font-bold">Route progression</span>
      <span class="text-sm text-ink-muted tabular-nums" title="Elapsed / total of the loop">
        {loopTime}
      </span>
    </p>
    <ol class="divide-y divide-line" aria-label="Route progression">
      {#each times.stops as stop, index (stop.huntId)}
        <RouteProgressionRow
          {stop}
          position={index + 1}
          state={progress ? stateOfStop(index, progress.currentIndex) : null}
          lap={progress?.currentIndex === index ? progress.current : null}
        />
      {/each}
    </ol>
  </div>
  <p class="flex items-center gap-1.5 text-sm text-ink-muted">
    <Repeat size={14} aria-hidden="true" />
    Route repeats after stop {times.stops.length}
  </p>
</div>
