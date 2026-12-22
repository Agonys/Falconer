import type { GameState } from './GameStateHook';

/**
 * The messages Falconer may ask the game's page to send, as main built them. `hunt-favorite` is
 * one hunt's star: the game's method builds `set-hunt-favorites` from its own list.
 */
export type PageLootMessage =
  | { type: 'set-auto-loot'; disabledItemIds: number[] }
  | { type: 'quick-sell-configure'; itemId: number; enabled: boolean; destination?: string }
  | { type: 'import-loot-config'; entries: unknown[]; scope?: unknown }
  | { type: 'hunt-favorite'; huntId: string; isFavorite: boolean };

/**
 * A click on a loot choice here, sent by the game's own method: one message, and the page's own
 * state follows it, so what it shows and next sends include the change. False: not sent.
 */
export function sendLootMessage(state: GameState | null, message: PageLootMessage): boolean {
  if (!state) return false;

  switch (message.type) {
    case 'set-auto-loot':
      if (!state.setAutoLootDisabledItemIds) return false;

      state.setAutoLootDisabledItemIds(new Set(message.disabledItemIds));
      return true;
    case 'quick-sell-configure':
      if (!state.configureQuickSellItem) return false;

      state.configureQuickSellItem(message.itemId, message.enabled, message.destination);
      return true;
    case 'import-loot-config':
      if (!state.importLootConfig) return false;

      state.importLootConfig(message.entries, message.scope);
      return true;
    case 'hunt-favorite':
      if (!state.setHuntFavorite) return false;

      state.setHuntFavorite(message.huntId, message.isFavorite);
      return true;
    default:
      return false;
  }
}
