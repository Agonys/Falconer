/** "45s", "2m 05s": a lap is too short to count in whole minutes. */
export function formatLapTime(lapMs: number): string {
  const seconds = Math.max(0, Math.round(lapMs / 1000));
  const minutes = Math.floor(seconds / 60);

  return minutes > 0 ? `${minutes}m ${String(seconds % 60).padStart(2, '0')}s` : `${seconds}s`;
}
