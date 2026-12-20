function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** What is left of a prey: `01:59:42`. */
export function formatPreyTime(remainingMs: number): string {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000));

  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}

/** How long until a new list is free: `12h 51m`, `8m`. */
export function formatFreeIn(waitMs: number): string {
  const minutes = Math.max(0, Math.floor(waitMs / 60_000));
  const hours = Math.floor(minutes / 60);

  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
