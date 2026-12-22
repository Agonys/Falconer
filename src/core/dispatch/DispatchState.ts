/** Where a marked item goes, as the game names it. */
export type DispatchDestination = 'sell' | 'depot' | 'guild';

/** The game's "Sell on its own when…": kept and run by the server (Premium). */
export interface SellRules {
  onCapacityFull: boolean;
  everyHalfHour: boolean;
}

/** What the server says of dispatching loot. */
export interface DispatchState {
  /** The items hunts don't pick up (`auto-loot-update`); null until said. */
  disabledLootIds: number[] | null;
  /** The marked item ids (`quick-sell-update`); null until said. */
  markedItemIds: number[] | null;
  /** Where a marked one goes when it isn't sold. */
  routes: Record<number, 'depot' | 'guild'>;
  /** The items the guild bank takes. */
  guildItemIds: number[];
  /** When the next dispatch from a hunt may go (ms since 1970); null: now. */
  cooldownEndsAt: number | null;
  /** When the server's next timed sale is (`everyHalfHour`); null: none running. */
  sellTimerEndsAt: number | null;
  /** The server is about to sell on its own: when, and why. null: it isn't. */
  preview: { endsAt: number; trigger: 'capacity' | 'timer' } | null;
  /** null until `hunt-sell-rules` came. */
  sellRules: SellRules | null;
}

export function createDispatchState(): DispatchState {
  return {
    disabledLootIds: null,
    markedItemIds: null,
    routes: {},
    guildItemIds: [],
    cooldownEndsAt: null,
    sellTimerEndsAt: null,
    preview: null,
    sellRules: null,
  };
}
