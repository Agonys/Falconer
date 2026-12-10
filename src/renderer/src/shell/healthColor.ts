/**
 * The game's health colours: the bar and the name above a creature change colour at these
 * percentages. Values from OTClient's Creature::setHealthPercent, which copies the game client.
 */
const HEALTH_COLOR_STEPS = [
  { above: 92, color: 'var(--health-full)' },
  { above: 60, color: 'var(--health-high)' },
  { above: 30, color: 'var(--health-half)' },
  { above: 8, color: 'var(--health-low)' },
  { above: 3, color: 'var(--health-critical)' },
] as const;

export function healthColor(percent: number): string {
  return HEALTH_COLOR_STEPS.find((step) => percent > step.above)?.color ?? 'var(--health-dying)';
}
