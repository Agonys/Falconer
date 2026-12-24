import type { GameMessage } from '@core/protocol/messageTypes';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

function toPercent(value: unknown, needed: unknown): number | null {
  if (!isFiniteNumber(value) || !isFiniteNumber(needed) || needed <= 0) return null;

  return Math.floor(Math.max(0, Math.min(1, value / needed)) * 100);
}

/**
 * How far each skill, and the magic level (`magic`), is into its current level, in whole percents,
 * from `player-stats`; null when it says none.
 */
export function readSkillPercents(message: GameMessage): Record<string, number> | null {
  const { skillProgress, skillProgressNeeded, magicProgress, magicProgressNeeded } = message;
  if (!isRecord(skillProgress) || !isRecord(skillProgressNeeded)) return null;

  const entries = Object.entries(skillProgress).map(
    ([skill, value]) => [skill, toPercent(value, skillProgressNeeded[skill])] as const,
  );
  entries.push(['magic', toPercent(magicProgress, magicProgressNeeded)]);

  return Object.fromEntries(
    entries.filter((entry): entry is [string, number] => entry[1] !== null),
  );
}
