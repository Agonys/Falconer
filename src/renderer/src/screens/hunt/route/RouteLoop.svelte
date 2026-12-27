<script lang="ts">
  import type { HuntRouteLap } from '@shared/views/HuntRoute';
  import { formatLapTime } from './formatLapTime';
  import { listRouteArcs, type RouteArc } from './listRouteArcs';
  import type { RouteTimes } from './listRouteTimes';
  import RoutePortrait from './RoutePortrait.svelte';
  import { TRACK_BOX, trackPoint } from './trackPoint';

  interface Props {
    times: RouteTimes;
    /** The stop being walked, from 0; -1 while the route doesn't run. */
    walkedIndex: number;
    lap: HuntRouteLap | null;
  }

  let { times, walkedIndex, lap }: Props = $props();

  /** Out of the whole way round: the space between two stops' pieces. */
  const GAP = 0.024;
  const POINTS_PER_ARC = 32;

  const arcs = $derived(listRouteArcs(times));
  const walked = $derived(times.stops[walkedIndex]);
  const walk = $derived(walked && lap?.huntId === walked.huntId ? lap : null);
  const done = $derived(walk ? (walk.isChanging ? 1 : Math.min(1, walk.at / walk.total)) : null);
  const unmeasured = $derived(times.stops.filter(({ lapMs }) => lapMs === null).length);
  // Ten pictures round the loop are drawn smaller than five.
  const pictureSize = $derived(times.stops.length > 6 ? 32 : 44);

  /** The line of an arc's first `part`, short of its neighbours by the gap. */
  function line({ from, length }: RouteArc, part = 1): string {
    const start = from + GAP / 2;
    const drawn = Math.max(0, length - GAP) * part;

    return Array.from({ length: POINTS_PER_ARC + 1 }, (_, i) => {
      const { x, y } = trackPoint(start + (drawn * i) / POINTS_PER_ARC);

      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join('');
  }

  /** Where something of an arc's middle sits, as the box's percents. */
  function place({ from, length }: RouteArc, outwards: number): string {
    const { x, y } = trackPoint(from + length / 2, outwards);

    return `left:${(x / TRACK_BOX) * 100}%;top:${(y / TRACK_BOX) * 100}%`;
  }

  function head(arc: RouteArc, part: number): { x: number; y: number } {
    return trackPoint(arc.from + GAP / 2 + Math.max(0, arc.length - GAP) * part);
  }
</script>

<!-- The list under it says the same in words. -->
<div class="relative mx-auto aspect-square w-full max-w-88">
  <svg viewBox="0 0 {TRACK_BOX} {TRACK_BOX}" class="absolute inset-0 size-full" aria-hidden="true">
    {#each arcs as arc, index (index)}
      {@const isUnknown = times.stops[index]?.lapMs === null}
      <path
        d={line(arc)}
        fill="none"
        stroke-width={isUnknown ? 6 : 10}
        stroke-linecap="round"
        stroke-dasharray={isUnknown ? '2 11' : undefined}
        class={index === walkedIndex ? 'stroke-gain/35' : 'stroke-line-strong'}
      />
      {#if index === walkedIndex && done !== null}
        {@const dot = head(arc, done)}
        <path d={line(arc, done)} fill="none" stroke-width="10" stroke-linecap="round" class="stroke-gain" />
        <circle cx={dot.x} cy={dot.y} r="4" class="fill-ink" />
      {/if}
    {/each}
  </svg>

  {#each times.stops as { huntId, hunt }, index (huntId)}
    {@const arc = arcs[index]}
    {#if arc}
      <span class="absolute -translate-x-1/2 -translate-y-1/2" style={place(arc, 32)}>
        <RoutePortrait {hunt} size={pictureSize} />
      </span>
      <span
        class={[
          'absolute -translate-x-1/2 -translate-y-1/2 text-sm tabular-nums',
          index === walkedIndex ? 'font-bold text-gain' : 'text-ink-muted',
        ]}
        style={place(arc, -19)}
        aria-hidden="true"
      >
        {index + 1}
      </span>
    {/if}
  {/each}

  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
    <span class="text-2xl font-bold tabular-nums">
      {times.roundMs === null ? '—' : formatLapTime(times.roundMs)}
    </span>
    <span class="text-sm text-ink-muted">
      {times.roundMs === null ? `${unmeasured} not measured` : 'each round'}
    </span>
    {#if walked}
      <span class="mt-1 flex items-center gap-1.5 rounded-full border border-gain px-2 text-sm">
        <span class="size-2 rounded-full bg-gain"></span>
        Stop {walkedIndex + 1} of {times.stops.length}
      </span>
      {#if walk && done !== null}
        <span class="text-sm tabular-nums">
          {walk.isChanging ? 'Moving on' : `Lap ${Math.round(done * 100)}%`}
        </span>
        {#if !walk.isChanging && walked.lapMs !== null}
          <span class="text-sm text-ink-muted tabular-nums">
            ~{formatLapTime(walked.lapMs * (1 - done))} left
          </span>
        {/if}
      {/if}
    {/if}
  </div>
</div>
