/** `29:59` until a time, as the game counts its dispatch cooldown; null once it has passed. */
export function formatCountdown(endsAt: number | null, now: number): string | null {
  if (endsAt === null || endsAt <= now) return null;

  const seconds = Math.ceil((endsAt - now) / 1000);

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
