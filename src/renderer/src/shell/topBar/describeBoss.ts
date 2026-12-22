import { formatCountdown } from '@renderer/screens/character/formatCountdown';
import type { InGameBoss } from '@shared/views/GameViewCharacter';

/** A boss room's line on the tile: `Boss 62% · 29:12` while it is fought. */
export function describeBoss(
  { healthPercent, endsAt, isDefeated }: InGameBoss,
  now: number,
): string {
  if (isDefeated) return 'Boss defeated';
  if (healthPercent === null) return 'Boss room';

  const timeLeft = formatCountdown(endsAt, now);

  return [`Boss ${healthPercent}%`, timeLeft].filter(Boolean).join(' · ');
}
