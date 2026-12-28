<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import Star from '@lucide/svelte/icons/star';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import { formatLapTime } from './formatLapTime';
  import type { BestiaryHuntRow } from './listBestiaryRows';

  interface Props {
    row: BestiaryHuntRow;
    isHuntingNow: boolean;
    /** The hunt is on the route. */
    isSelected: boolean;
    /** Why else the hunt can't be added; null when nothing stops it. */
    reason: string | null;
    isGrayed: boolean;
    canAdd: boolean;
    onAdd: () => void;
  }

  let { row, isHuntingNow, isSelected, reason, isGrayed, canAdd, onAdd }: Props = $props();

  const { hunt, monster, difficulty, lapMs, step, inHuntMs, laps, onRouteMs } = $derived(row);
  const lapTime = $derived(lapMs === null ? '—' : formatLapTime(lapMs));
  const lapTitle = $derived(
    [
      lapMs === null ? 'No lap measured' : 'Average of your own route laps of this hunt',
      difficulty && `on ${difficulty}`,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** As the Bestiary's badge draws it: filled and gold once a tier is reached. */
  function starClass(tier: number): string {
    if (tier === 0) return 'text-ink-muted';

    return isGrayed ? 'fill-current' : 'fill-current text-gold';
  }

  function format(count: number): string {
    return count.toLocaleString('en-US');
  }
</script>

<!-- Off screen a row is neither laid out nor painted; its height is guessed until it was drawn. -->
<li class="[contain-intrinsic-size:auto_4.75rem] [content-visibility:auto]">
  <!-- Narrow: the progress goes under the name. Grayed by colour and a dashed line, not faded. -->
  <button
    type="button"
    class={[
      'grid w-full grid-cols-[4rem_minmax(0,1fr)_4.5rem_5.5rem] items-center gap-x-3 rounded-lg border px-2 py-1 text-left focus-visible:-outline-offset-2 enabled:hover:border-focus @min-[38rem]:grid-cols-[4rem_minmax(0,2fr)_minmax(0,3fr)_5rem_7rem] @min-[44rem]:grid-cols-[4rem_minmax(0,2fr)_minmax(0,3fr)_5.5rem_5rem_7rem]',
      isGrayed ? 'border-dashed border-line text-ink-muted' : 'border-line bg-surface-raised',
    ]}
    disabled={!canAdd}
    onclick={onAdd}
  >
    <span class={['row-span-2 flex @min-[38rem]:row-span-1', isGrayed && 'opacity-60 grayscale']}>
      <GameIcon
        src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
        fallback={Skull}
        size={64}
      />
    </span>
    <span class="min-w-0">
      <span class="block text-base font-bold wrap-break-word">
        {monster.name}
        {#if isSelected}
          <span class="mx-1" aria-hidden="true">·</span><span class="text-sm">Selected</span>
        {/if}
      </span>
      <span class="flex items-center gap-1.5 text-sm text-ink-muted">
        {#if isHuntingNow}
          <span class="size-2.5 shrink-0 rounded-full bg-gain" title="Hunting here now"></span>
          <span class="sr-only">Hunting here now:</span>
        {/if}
        <span class="truncate" title={hunt.name}>{hunt.name}</span>
      </span>
      <!-- Too narrow for a column of its own. -->
      <span class="block text-sm text-ink-muted tabular-nums @min-[44rem]:hidden" title={lapTitle}>
        Avg. lap {lapTime}{difficulty ? ` · ${difficulty}` : ''}
      </span>
      {#if reason}
        <span class="block text-sm font-bold">{reason}</span>
      {/if}
    </span>
    <span
      class="col-span-3 col-start-2 row-start-2 min-w-0 @min-[38rem]:col-span-1 @min-[38rem]:col-start-3 @min-[38rem]:row-start-1"
    >
      {#if step}
        <span class="flex flex-wrap justify-between gap-x-3 text-sm tabular-nums">
          <span class="sr-only">Tier {step.tier} to {step.tier + 1}</span>
          <span class="flex items-center gap-1" aria-hidden="true">
            {step.tier}
            <Star size={14} class={starClass(step.tier)} />
            →
            {step.tier + 1}
            <Star size={14} class={starClass(step.tier + 1)} />
          </span>
          <span class="text-ink-muted">{format(step.progress)} / {format(step.size)}</span>
        </span>
        <span class="mt-1 block h-1.5 overflow-hidden rounded-full bg-line">
          <span
            class={['block h-full', isGrayed ? 'bg-ink-muted' : 'bg-mana']}
            style:width="{Math.min(100, (step.progress / step.size) * 100)}%"
          ></span>
        </span>
      {/if}
    </span>
    <span
      class="hidden min-w-0 text-right text-sm tabular-nums @min-[44rem]:col-start-4 @min-[44rem]:row-start-1 @min-[44rem]:block"
      title={lapTitle}
    >
      <span class="sr-only">Average lap</span>
      {lapTime}
      {#if difficulty}
        <span class="block truncate text-ink-muted">{difficulty}</span>
      {/if}
    </span>
    <span
      class="col-start-3 row-start-1 text-right text-sm tabular-nums @min-[38rem]:col-start-4 @min-[44rem]:col-start-5"
      title={laps === null
        ? 'Rough: from your own kills per minute in this hunt'
        : 'Rough: from your own laps of this hunt on a route'}
    >
      {#if inHuntMs !== null}
        ~{formatFreeIn(inHuntMs)}
        {#if laps !== null}
          <span class="block text-ink-muted">{format(laps)} laps</span>
        {/if}
      {/if}
    </span>
    <span
      class="col-start-4 row-start-1 text-right text-lg font-bold tabular-nums @min-[38rem]:col-start-5 @min-[44rem]:col-start-6"
      title="Rough: from your own laps of every stop on the route"
    >
      {onRouteMs === null ? '' : `~${formatFreeIn(onRouteMs)}`}
    </span>
  </button>
</li>
