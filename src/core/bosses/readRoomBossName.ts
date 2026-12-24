import { dailyBossName } from '@core/bosses/dailyBossName';

const BOSS_SCENARIO_PREFIX = 'boss-';

/** The boss a room is for, by the `scenarioId` of `instance-enter`; null anywhere else. */
export function readRoomBossName(scenarioId: unknown): string | null {
  if (typeof scenarioId !== 'string' || !scenarioId.startsWith(BOSS_SCENARIO_PREFIX)) return null;

  return dailyBossName(scenarioId.slice(BOSS_SCENARIO_PREFIX.length));
}
