import type { GameState } from '@page/game/GameStateHook';
import { sendLootMessage } from '@page/game/sendLootMessage';
import { describe, expect, it, vi } from 'vitest';

describe('sendLootMessage', () => {
  it('calls the game’s own method for each message', () => {
    const state = {
      selectTradeTab: vi.fn(),
      setAutoLootDisabledItemIds: vi.fn(),
      configureQuickSellItem: vi.fn(),
      importLootConfig: vi.fn(),
      setHuntFavorite: vi.fn(),
    } satisfies GameState;

    sendLootMessage(state, { type: 'set-auto-loot', disabledItemIds: [1] });
    sendLootMessage(state, { type: 'quick-sell-configure', itemId: 2, enabled: false });
    sendLootMessage(state, { type: 'import-loot-config', entries: [], scope: { total: 1 } });

    sendLootMessage(state, { type: 'hunt-favorite', huntId: 'a', isFavorite: true });

    expect(state.setHuntFavorite).toHaveBeenCalledWith('a', true);
    expect(state.setAutoLootDisabledItemIds).toHaveBeenCalledWith(new Set([1]));
    expect(state.configureQuickSellItem).toHaveBeenCalledWith(2, false, undefined);
    expect(state.importLootConfig).toHaveBeenCalledWith([], { total: 1 });
  });

  it('calls one method, once, for one message', () => {
    const calls = vi.fn();
    const state = {
      selectTradeTab: calls,
      setAutoLootDisabledItemIds: calls,
      configureQuickSellItem: calls,
      importLootConfig: calls,
      setHuntFavorite: calls,
    } satisfies GameState;

    sendLootMessage(state, { type: 'quick-sell-configure', itemId: 2, enabled: false });

    expect(calls).toHaveBeenCalledTimes(1);
  });

  it('says so when the game or its method isn’t there', () => {
    const message = { type: 'set-auto-loot' as const, disabledItemIds: [] };

    expect(sendLootMessage(null, message)).toBe(false);
    expect(sendLootMessage({ selectTradeTab: vi.fn() }, message)).toBe(false);
  });
});
