import type { GameMessage } from '@core/protocol/messageTypes';
import type { Bosstiary } from './Bosstiary';

/** The one message a boss's "Default" sends; null for a boss not listed or stars not open. */
export function createBossDefaultMessage(
  bosstiary: Bosstiary | null,
  bossId: string,
  stars: number,
): GameMessage | null {
  const boss = bosstiary?.bosses.find(({ id }) => id === bossId);
  if (!boss || !Number.isInteger(stars) || stars < 0 || stars > boss.stars) return null;

  return { type: 'bosstiary-pattern', bossId, stars };
}
