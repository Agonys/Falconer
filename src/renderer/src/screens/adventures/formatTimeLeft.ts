const HOUR_MINUTES = 60;
const DAY_HOURS = 24;

/** How long until a timer ends, as the game writes it: `13h07`, `12 min`, `2d3h`. */
export function formatTimeLeft(remainingMs: number): string {
  const minutes = Math.max(1, Math.ceil(remainingMs / 60_000));
  const hours = Math.floor(minutes / HOUR_MINUTES);
  if (hours === 0) return `${minutes} min`;
  if (hours >= 2 * DAY_HOURS) return `${Math.floor(hours / DAY_HOURS)}d${hours % DAY_HOURS}h`;

  return `${hours}h${String(minutes % HOUR_MINUTES).padStart(2, '0')}`;
}
