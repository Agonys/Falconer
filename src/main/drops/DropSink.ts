import type { LootedDrop, SessionState } from '@core/session/SessionState';

/** What a message source tells of its character's loot: `DropHistoryKeeper`. */
export interface DropSink {
  startHunt(character: string, huntStartedAt: number): void;
  /** A message of that hunt's came: it is running, or has just ended. */
  heard(character: string, huntStartedAt: number, isRunning: boolean): void;
  add(character: string, drop: LootedDrop, state: SessionState): void;
}
