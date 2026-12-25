function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** As the game writes it on a slot: `1.4`, then `42`, `4:05` and, past an hour, `1:30` (h:mm). */
export function formatCooldown(remainingMs: number): string {
  if (remainingMs < 10_000) return (Math.max(0, remainingMs) / 1000).toFixed(1);

  const seconds = Math.ceil(remainingMs / 1000);
  if (seconds <= 60) return String(seconds);
  if (seconds <= 3600) return `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;

  const minutes = Math.ceil(seconds / 60);

  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;
}
