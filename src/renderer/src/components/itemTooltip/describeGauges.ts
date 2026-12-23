import type { TooltipItem } from './tooltipItem';

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
/** With this much or less of the full amount left, the bar turns orange. */
const LOW_PART = 1 / 3;

/** Time or charges left; `part` only where the full amount is known, for a bar. */
export interface Gauge {
  label: 'Duration' | 'Charges';
  text: string;
  part: number | null;
  isLow: boolean;
}

/** In the game's words: whole hours, else whole minutes, else seconds. */
function formatAmount(ms: number): string {
  const [size, unit] =
    ms >= HOUR_MS
      ? [HOUR_MS, 'hour']
      : ms >= MINUTE_MS
        ? [MINUTE_MS, 'minute']
        : [SECOND_MS, 'second'];
  const count = Math.floor(ms / size);

  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

function toGauge(label: Gauge['label'], text: string, part: number | null): Gauge {
  return { label, text, part, isLow: part !== null && part <= LOW_PART };
}

function describeDuration(item: TooltipItem, nowMs: number): Gauge | null {
  const { duration, stats } = item;
  if (!duration)
    return stats?.durationMs ? toGauge('Duration', formatAmount(stats.durationMs), null) : null;

  const { remainingMs, totalMs, saidAtMs } = duration;
  const spentMs = item.isRunningDown ? Math.max(0, nowMs - saidAtMs) : 0;
  const leftMs = Math.max(0, remainingMs - spentMs);
  const text =
    leftMs >= totalMs ? `brand new (${formatAmount(totalMs)})` : `${formatAmount(leftMs)} left`;

  return toGauge('Duration', text, Math.min(1, leftMs / totalMs));
}

function describeCharges({ stats, chargesTotal }: TooltipItem): Gauge | null {
  const charges = stats?.charges;
  if (!charges) return null;
  if (!chargesTotal) return toGauge('Charges', String(charges), null);

  return toGauge('Charges', `${charges} / ${chargesTotal}`, Math.min(1, charges / chargesTotal));
}

/** An item's time and charges left, as of `nowMs`. */
export function describeGauges(item: TooltipItem, nowMs: number): Gauge[] {
  const gauges = [describeDuration(item, nowMs), describeCharges(item)];

  return gauges.filter((gauge) => gauge !== null);
}
