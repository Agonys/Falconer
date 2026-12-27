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

<!-- One column, but just under the halved layout (52 to 61rem of pane) the list has its own. -->
<div
  class="flex min-w-0 flex-col gap-2 @min-[52rem]/page:@max-[61rem]/page:grid @min-[52rem]/page:@max-[61rem]/page:grid-cols-[20rem_minmax(0,1fr)] @min-[52rem]/page:@max-[61rem]/page:items-start"
>
  <div class="flex min-w-0 flex-col gap-2">
    <RouteSummary {times} {progress} {leaderName} />
    <RouteOverview {times} {progress} />
  </div>
  <RouteProgression {times} {progress} />
</div>
