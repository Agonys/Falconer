<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import { findNearestPoint } from './findNearestPoint';
  import HuntFace from './HuntFace.svelte';
  import { makeAxis } from './makeAxis';
  import { listTopHuntIds, type RecordedHunt } from './rankHunts';

  interface Props {
    hunts: RecordedHunt[];
    selectedId: string | null;
    onSelect: (huntId: string) => void;
  }

  let { hunts, selectedId, onSelect }: Props = $props();

  /** The height follows the width, between these. */
  const MIN_HEIGHT_PX = 360;
  const MAX_HEIGHT_PX = 560;
  const HEIGHT_PER_WIDTH = 0.6;
  const MARGIN_PX = { top: 20, right: 20, bottom: 38, left: 52 };
  const TICK_SPACING_PX = { x: 70, y: 45 };
  const REACH_PX = 20;
  const ICON_PX = 32;
  /** How many of each ranking are drawn as their monster; the rest are dots. */
  const TOP_ICONS = 5;
  const TOOLTIP_WIDTH_PX = 176;

  // Drawn in real pixels, so the text keeps its size in a narrow pane.
  let width = $state(0);
  let hoveredId = $state<string | null>(null);

  const right = $derived(Math.max(width - MARGIN_PX.right, MARGIN_PX.left + 1));
  const height = $derived(
    Math.min(MAX_HEIGHT_PX, Math.max(MIN_HEIGHT_PX, Math.round(width * HEIGHT_PER_WIDTH))),
  );
  const bottom = $derived(height - MARGIN_PX.bottom);
  const plotWidth = $derived(right - MARGIN_PX.left);
  const plotHeight = $derived(bottom - MARGIN_PX.top);
  const xAxis = $derived(
    makeAxis(
      hunts.map((hunt) => hunt.experiencePerHour),
      Math.max(2, Math.floor(plotWidth / TICK_SPACING_PX.x)),
    ),
  );
  const yAxis = $derived(
    makeAxis(
      hunts.map((hunt) => hunt.balancePerHour),
      Math.floor(plotHeight / TICK_SPACING_PX.y),
    ),
  );

  function placeX(value: number): number {
    return MARGIN_PX.left + ((value - xAxis.min) / (xAxis.max - xAxis.min)) * plotWidth;
  }

  function placeY(value: number): number {
    return bottom - ((value - yAxis.min) / (yAxis.max - yAxis.min)) * plotHeight;
  }

  const points = $derived(
    hunts.map((hunt) => ({
      ...hunt,
      x: placeX(hunt.experiencePerHour),
      y: placeY(hunt.balancePerHour),
    })),
  );
  const topIds = $derived(listTopHuntIds(hunts, TOP_ICONS));
  // The selected one last: nothing covers it.
  const faces = $derived(
    points
      .filter((point) => topIds.has(point.id) || point.id === selectedId)
      .sort((first, second) => Number(first.id === selectedId) - Number(second.id === selectedId)),
  );
  const selected = $derived(points.find((point) => point.id === selectedId));
  const hovered = $derived(points.find((point) => point.id === hoveredId));

  function pointAt(event: MouseEvent): string | null {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;

    return findNearestPoint(points, x, y, REACH_PX)?.id ?? null;
  }

  function selectAt(event: MouseEvent): void {
    const huntId = pointAt(event);
    if (huntId) onSelect(huntId);
  }
</script>

<!-- A pointer's shortcut: the lists above select the same hunts from the keyboard. -->
<button
  type="button"
  tabindex="-1"
  aria-label="Chart of your records: click a point to select its hunt"
  class={['relative block w-full overflow-hidden text-left', !hovered && 'cursor-default']}
  bind:clientWidth={width}
  onpointermove={(event) => (hoveredId = pointAt(event))}
  onpointerleave={() => (hoveredId = null)}
  onclick={selectAt}
>
  <svg
    class="block fill-ink-muted text-[11px]"
    {width}
    {height}
    role="img"
    aria-label="Profit per hour against XP per hour, one point per hunt"
  >
    {#each yAxis.ticks as tick (tick)}
      <line
        class={tick === 0 ? 'stroke-line-strong' : 'stroke-line'}
        x1={MARGIN_PX.left}
        x2={right}
        y1={placeY(tick)}
        y2={placeY(tick)}
      />
      <text x={MARGIN_PX.left - 6} y={placeY(tick)} text-anchor="end" dominant-baseline="middle">
        {formatCompactNumber(tick)}
      </text>
    {/each}
    {#each xAxis.ticks as tick (tick)}
      <line class="stroke-line" x1={placeX(tick)} x2={placeX(tick)} y1={MARGIN_PX.top} y2={bottom} />
      <text x={placeX(tick)} y={bottom + 14} text-anchor="middle">{formatCompactNumber(tick)}</text>
    {/each}
    <text x={MARGIN_PX.left + plotWidth / 2} y={height - 6} text-anchor="middle">XP/h</text>
    <text
      transform="translate(11 {MARGIN_PX.top + plotHeight / 2}) rotate(-90)"
      text-anchor="middle"
    >
      Profit gp/h
    </text>

    {#if selected}
      <path
        class="fill-none stroke-ink-muted [stroke-dasharray:3_3]"
        d="M{MARGIN_PX.left} {selected.y}H{selected.x}V{bottom}"
      />
    {/if}
    {#each points as point (point.id)}
      <circle
        class={[
          'stroke-surface stroke-2',
          point.balancePerHour < 0 ? 'fill-loss' : 'fill-gold',
        ]}
        cx={point.x}
        cy={point.y}
        r={point.id === hoveredId ? 6 : 5}
        data-hunt={point.id}
      />
    {/each}
    {#if selected}
      <circle class="fill-focus/20 stroke-focus stroke-2" cx={selected.x} cy={selected.y} r="20" />
    {/if}
  </svg>

  {#each faces as face (face.id)}
    <span
      class="pointer-events-none absolute flex"
      style:left="{face.x - ICON_PX / 2}px"
      style:top="{face.y - ICON_PX / 2}px"
    >
      <HuntFace monster={face.face} size={ICON_PX} />
    </span>
  {/each}

  {#if hovered}
    <span
      class="pointer-events-none absolute block rounded-md border border-line-strong bg-surface-raised px-2 py-1 text-xs"
      style:width="{TOOLTIP_WIDTH_PX}px"
      style:left="{Math.max(0, Math.min(hovered.x - TOOLTIP_WIDTH_PX / 2, width - TOOLTIP_WIDTH_PX))}px"
      style:top="{hovered.y > height / 2 ? hovered.y - 76 : hovered.y + 18}px"
    >
      <span class="block truncate font-bold">{hovered.name}</span>
      <span class="block">{formatCompactNumber(hovered.experiencePerHour)} XP/h</span>
      <span class="block">{formatCompactNumber(hovered.balancePerHour)} gp/h</span>
    </span>
  {/if}
</button>
