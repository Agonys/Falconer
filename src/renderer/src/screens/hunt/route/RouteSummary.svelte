<script lang="ts">
  import { MAX_ROUTE_HUNTS } from '@shared/huntEntry/readRouteStartBlock';
  import { formatLapTime } from './formatLapTime';
  import type { RouteTimes } from './listRouteTimes';
  import type { RouteProgress } from './readRouteProgress';

  interface Props {
    times: RouteTimes;
    /** null while the route doesn't run. */
    progress: RouteProgress | null;
    /** Whose run it is, when the party follows a leader's. */
    leaderName: string | null;
  }

  let { times, progress, leaderName }: Props = $props();

  const unmeasured = $derived(times.stops.filter(({ lapMs }) => lapMs === null).length);

  function show(ms: number | null): string {
    return ms === null ? '—' : `~${formatLapTime(ms)}`;
  }
</script>

<div class="flex flex-col gap-2 rounded-lg border border-line bg-surface-raised p-2.5">
  <p class="flex flex-wrap items-center gap-2 text-sm">
    <span
      class={[
        'rounded-full border px-2 text-xs font-bold uppercase',
        progress ? 'border-gain text-gain' : 'border-line-strong text-ink-muted',
      ]}
    >
      {progress ? 'Active' : 'Not running'}
    </span>
    <span class="text-ink-muted">
      {leaderName ? `${leaderName}'s route` : 'One lap of every stop'}
    </span>
  </p>
  <p class="text-3xl font-bold tabular-nums">
    {times.roundMs === null ? '—' : formatLapTime(times.roundMs)}
  </p>
  {#if times.roundMs === null}
    <p class="text-sm text-ink-muted">
      {unmeasured} of {times.stops.length} laps not measured yet.
    </p>
  {/if}
  <dl class={['grid gap-1.5 text-center', progress ? 'grid-cols-3' : 'grid-cols-1']}>
    <div class="rounded-md border border-line px-1 py-1">
      <dt class="text-xs text-ink-muted uppercase">Stops</dt>
      <dd class="font-bold tabular-nums">
        {times.stops.length}<span class="text-sm text-ink-muted">/{MAX_ROUTE_HUNTS}</span>
      </dd>
    </div>
    {#if progress}
      <div class="rounded-md border border-line px-1 py-1">
        <dt class="text-xs text-ink-muted uppercase">Elapsed</dt>
        <dd class="text-sm font-bold text-gain tabular-nums">{show(progress.elapsedMs)}</dd>
      </div>
      <div class="rounded-md border border-line px-1 py-1">
        <dt class="text-xs text-ink-muted uppercase">Left</dt>
        <dd class="text-sm font-bold tabular-nums">{show(progress.leftMs)}</dd>
      </div>
    {/if}
  </dl>
</div>
