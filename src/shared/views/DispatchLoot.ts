// The window's copy of the core's dispatch state: core and shared import nothing from each other.

export type DispatchDestination = 'sell' | 'depot' | 'guild';

export interface SellRules {
  onCapacityFull: boolean;
  everyHalfHour: boolean;
}

export interface DispatchView {
  /** `city`: the shop's sale; `hunt`: a courier; null: not from here (arenas, towers, quests). */
  reach: 'city' | 'hunt' | null;
  /** null until the game said. */
  isPremium: boolean | null;
  isInGuild: boolean;
  /** The items hunts don't pick up; null until the game said. */
  disabledLootIds: number[] | null;
  /** null until the game said what is marked. */
  markedItemIds: number[] | null;
  routes: Record<number, 'depot' | 'guild'>;
  guildItemIds: number[];
  /** Times in ms since 1970; null: none. */
  cooldownEndsAt: number | null;
  sellTimerEndsAt: number | null;
  preview: { endsAt: number; trigger: 'capacity' | 'timer' } | null;
  sellRules: SellRules | null;
}
