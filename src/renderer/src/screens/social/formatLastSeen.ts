const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

/** "last seen 3h ago", in the game's steps: minutes, hours, days. */
export function formatLastSeen(lastSeenAt: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - lastSeenAt) / MINUTE_MS);
  if (minutes < 1) return 'last seen just now';
  if (minutes < MINUTES_PER_HOUR) return `last seen ${minutes}m ago`;

  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return `last seen ${hours}h ago`;

  return `last seen ${Math.floor(hours / HOURS_PER_DAY)}d ago`;
}
