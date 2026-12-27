<script lang="ts">
  import type { HuntRouteLap } from '@shared/views/HuntRoute';
  import { formatLapTime } from './formatLapTime';
  import type { RouteTimes } from './listRouteTimes';
  import RouteLoop from './RouteLoop.svelte';
  import RoutePortrait from './RoutePortrait.svelte';

  interface Props {
    times: RouteTimes;
    /** The stop being walked; undefined while the route doesn't run. */
    walkedId: string | undefined;
    lap: HuntRouteLap | null;
  }

  let { times, walkedId, lap }: Props = $props();

  const walkedIndex = $derived(times.stops.findIndex(({ huntId }) => huntId === walkedId));
</script>

<!-- Around a 1280px window the list stands beside the loop. -->
<div class="flex min-w-0 flex-col gap-2 @min-[56rem]/page:@max-[72rem]/page:flex-row @min-[56rem]/page:@max-[72rem]/page:items-start">
  <div class="@min-[56rem]/page:@max-[72rem]/page:w-80 @min-[56rem]/page:@max-[72rem]/page:shrink-0">
    <RouteLoop {times} {walkedIndex} {lap} />
  </div>
  <!-- A row a stop: its share of the round and its lap. -->
  <ol class="flex min-w-0 flex-col @min-[56rem]/page:@max-[72rem]/page:flex-1" aria-label="Lap times">
    {#each times.stops as { huntId, name, hunt, lapMs, share }, index (huntId)}
      {@const isWalked = index === walkedIndex}
      <li
        class={[
          'flex items-center gap-2 rounded-md px-1.5 py-0.5',
          isWalked && 'bg-surface-raised font-bold',
        ]}
        aria-current={isWalked ? 'step' : undefined}
      >
        <span
          class={[
            'flex size-5 shrink-0 items-center justify-center rounded-md text-xs tabular-nums',
            isWalked ? 'bg-gain text-surface' : 'bg-line text-ink-muted',
          ]}
        >
          {index + 1}
        </span>
        <RoutePortrait {hunt} size={32} />
        <span class="min-w-0 flex-1 text-sm">
          <span class="block wrap-break-word">{name}</span>
          {#if isWalked && lap?.huntId === huntId}
            <span class="block text-gain tabular-nums">
              {lap.isChanging ? 'Moving on' : `Lap ${Math.round(Math.min(1, lap.at / lap.total) * 100)}%`}
            </span>
          {/if}
        </span>
        <span class="w-9 shrink-0 text-right text-sm text-ink-muted tabular-nums">
          {share === null ? '' : `${Math.round(share * 100)}%`}
        </span>
        <span class={['w-16 shrink-0 text-right tabular-nums', isWalked && 'text-gain']}>
          {#if lapMs === null}
            <span class="text-ink-muted" title="No lap measured yet">—</span>
          {:else}
            {formatLapTime(lapMs)}
          {/if}
        </span>
      </li>
    {/each}
  </ol>
</div>
