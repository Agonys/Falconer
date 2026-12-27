<script lang="ts">
  import type { HuntRouteLap } from '@shared/views/HuntRoute';
  import type { RouteTimes } from './listRouteTimes';
  import RouteOverview from './RouteOverview.svelte';
  import RouteProgression from './RouteProgression.svelte';
  import RouteSummary from './RouteSummary.svelte';
  import { readRouteProgress } from './readRouteProgress';

  interface Props {
    times: RouteTimes;
    /** The stop being walked, from 0; -1 while the route doesn't run. */
    walkedIndex: number;
    lap: HuntRouteLap | null;
    /** Whose run it is, when the party follows a leader's. */
    leaderName: string | null;
  }

  let { times, walkedIndex, lap, leaderName }: Props = $props();

  const TICK_MS = 1000;

  let now = $state(Date.now());
  const progress = $derived(readRouteProgress(times, walkedIndex, lap, now));
  const isRunning = $derived(walkedIndex >= 0);

  // The elapsed time counts up between the game's reports.
  $effect(() => {
    if (!isRunning) return;
    now = Date.now();
    const tick = setInterval(() => (now = Date.now()), TICK_MS);

    return () => clearInterval(tick);
  });
</script>

<!-- Around a 1280px window the list stands beside the summary. -->
<div class="flex min-w-0 flex-col gap-2 @min-[56rem]/page:@max-[72rem]/page:flex-row @min-[56rem]/page:@max-[72rem]/page:items-start">
  <div class="flex min-w-0 flex-col gap-2 @min-[56rem]/page:@max-[72rem]/page:w-80 @min-[56rem]/page:@max-[72rem]/page:shrink-0">
    <RouteSummary {times} {progress} {leaderName} />
    <RouteOverview {times} {progress} />
  </div>
  <div class="min-w-0 @min-[56rem]/page:@max-[72rem]/page:flex-1">
    <RouteProgression {times} {progress} />
  </div>
</div>
