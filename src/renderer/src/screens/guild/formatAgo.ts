const MINUTE_MS = 60_000;
/** Each step's size in the one before it, as the game's guild window counts. */
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const DAYS_PER_WEEK = 7;
const WEEKS_PER_YEAR = 52;
const DAYS_PER_YEAR = 365;

/** "5m ago", "2w ago". */
export function formatAgo(at: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - at) / MINUTE_MS);
  if (minutes < 1) return 'just now';
  if (minutes < MINUTES_PER_HOUR) return `${minutes}m ago`;

  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return `${hours}h ago`;

  const days = Math.floor(hours / HOURS_PER_DAY);
  if (days < DAYS_PER_WEEK) return `${days}d ago`;

  const weeks = Math.floor(days / DAYS_PER_WEEK);

  return weeks < WEEKS_PER_YEAR ? `${weeks}w ago` : `${Math.floor(days / DAYS_PER_YEAR)}y ago`;
}
