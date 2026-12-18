export interface Axis {
  min: number;
  max: number;
  ticks: number[];
}

const NICE_STEPS = [1, 2, 5, 10];

function niceStep(rawStep: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));

  return (NICE_STEPS.find((step) => step * magnitude >= rawStep) ?? 10) * magnitude;
}

/** Round ticks around the values, about `tickCount` of them. */
export function makeAxis(values: number[], tickCount: number): Axis {
  let low = values.length > 0 ? Math.min(...values) : 0;
  let high = values.length > 0 ? Math.max(...values) : 1;
  // One value (or all equal) still needs a span, to sit in the middle of.
  if (low === high) {
    const half = Math.abs(low) / 2 || 1;
    low -= half;
    high += half;
  }

  const step = niceStep((high - low) / tickCount);
  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  const ticks = Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);

  return { min: first * step, max: last * step, ticks };
}
