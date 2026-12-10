/**
 * The game's health colours: the bar and the name above a creature change colour at these
 * percentages. Values from OTClient's Creature::setHealthPercent, which copies the game client.
 */
const HEALTH_COLOR_STEPS = [
  { above: 92, color: 'var(--color-health-full)' },
  { above: 60, color: 'var(--color-health-high)' },
  { above: 30, color: 'var(--color-health-half)' },
  { above: 8, color: 'var(--color-health-low)' },
  { above: 3, color: 'var(--color-health-critical)' },
] as const;

export function healthColor(percent: number): string {
  return (
    HEALTH_COLOR_STEPS.find((step) => percent > step.above)?.color ?? 'var(--color-health-dying)'
  );
}
