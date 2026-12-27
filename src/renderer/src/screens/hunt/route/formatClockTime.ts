/** "0:45", "7:17": as a clock counts. */
export function formatClockTime(timeMs: number): string {
  const seconds = Math.max(0, Math.round(timeMs / 1000));

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
