<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import { formatLapTime } from './formatLapTime';
  import type { RouteStopTime } from './listRouteTimes';
  import RoutePortrait from './RoutePortrait.svelte';
  import type { CurrentLap, StopState } from './readRouteProgress';

  interface Props {
    stop: RouteStopTime;
    /** From 1. */
    position: number;
    /** null while the route doesn't run. */
    state: StopState | null;
    /** The lap being walked, on its row only. */
    lap: CurrentLap | null;
  }

  let { stop, position, state, lap }: Props = $props();

  const share = $derived(stop.share === null ? null : `${Math.round(stop.share * 100)}% of loop`);
  const about = $derived(
    [state === 'done' ? 'Completed' : state === 'pending' ? 'Pending' : null, share]
      .filter(Boolean)
      .join(' · '),
  );

  function show(ms: number | null, isRough = true): string {
    return ms === null ? '—' : `${isRough ? '~' : ''}${formatLapTime(ms)}`;
  }
</script>

<li
  class={['flex flex-col gap-1 px-2 py-1.5', lap && 'bg-gain/10']}
  aria-current={lap ? 'step' : undefined}
>
  <div class="flex items-center gap-2">
    <span
      class={[
        'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums',
        state === 'done' || state === 'current' ? 'border-gain text-gain' : 'border-line-strong',
      ]}
    >
      {#if state === 'done'}
        <Check size={14} aria-hidden="true" />
      {:else}
        {position}
      {/if}
    </span>
    <RoutePortrait hunt={stop.hunt} size={40} />
    <span class={['min-w-0 flex-1', state === 'pending' && 'text-ink-muted']}>
      {#if lap}
        <span class="mr-1 rounded-sm bg-gain px-1 text-xs font-bold text-surface uppercase">
          Now
        </span>
      {/if}
      <span class="font-bold wrap-break-word">{stop.name}</span>
      {#if about}
        <span class="block text-sm text-ink-muted">{about}</span>
      {/if}
    </span>
    <span class={['shrink-0 text-right tabular-nums', state === 'pending' && 'text-ink-muted']}>
      {show(stop.lapMs, state === 'pending')}
    </span>
  </div>
  {#if lap}
    <span class="block h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <span class="block h-full bg-gain" style:width="{(lap.done ?? 0) * 100}%"></span>
    </span>
    <p class="flex flex-wrap justify-between gap-x-2 text-sm tabular-nums">
      <span class="font-bold text-gain">
        {#if lap.isChanging}
          Moving on
        {:else}
          Elapsed {show(lap.elapsedMs, lap.isElapsedRough)}
        {/if}
      </span>
      <span>{lap.done === null ? '' : `${Math.round(lap.done * 100)}%`}</span>
    </p>
    <p class="flex flex-wrap justify-between gap-x-2 text-sm text-ink-muted tabular-nums">
      <span>Started at {show(lap.startsAtMs)}</span>
      <span>Est. finish {show(lap.endsAtMs)}</span>
    </p>
  {/if}
</li>
