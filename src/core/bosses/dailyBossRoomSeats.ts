import { dailyBossSeats } from './dailyBossSeats';

function toBossIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
}

/**
 * A room's seats, as the game counts them: what the room says, else the fewest among its boss and
 * those it runs after it (`sequence`, `itinerary`).
 */
export function dailyBossRoomSeats(bossId: string, room: Record<string, unknown>): number {
  if (typeof room.seats === 'number' && room.seats >= 1) return room.seats;

  const bossIds = [bossId, ...toBossIds(room.sequence), ...toBossIds(room.itinerary)];

  return Math.min(...bossIds.map(dailyBossSeats));
}
