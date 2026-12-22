import { applySentLootMessage } from '@core/dispatch/applySentLootMessage';
import { createLootClickMessage } from '@core/dispatch/createLootClickMessage';
import { createDispatchState } from '@core/dispatch/DispatchState';
import { createSessionState } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

const said = { ...createDispatchState(), disabledLootIds: [1], markedItemIds: [] };

describe('createLootClickMessage', () => {
  it('builds one message per click', () => {
    expect(createLootClickMessage(said, { type: 'take', itemIds: [2], isTaken: false })).toEqual({
      type: 'set-auto-loot',
      disabledItemIds: [1, 2],
    });
    expect(
      createLootClickMessage(said, {
        type: 'import',
        entries: [{ itemId: 2, autoLoot: true, destination: 'depot' }],
        listedCount: 3,
      }),
    ).toEqual({
      type: 'import-loot-config',
      entries: [{ itemId: 2, autoLoot: true, destination: 'depot' }],
      scope: { covered: 1, total: 3 },
    });
  });

  it('builds none while the game hasn’t said the choices', () => {
    const unsaid = createDispatchState();

    expect(
      createLootClickMessage(unsaid, { type: 'take', itemIds: [2], isTaken: true }),
    ).toBeNull();
    expect(
      createLootClickMessage(unsaid, {
        type: 'mark-all',
        itemIds: [2],
        destination: 'sell',
        listedCount: 1,
      }),
    ).toBeNull();
  });
});

describe('applySentLootMessage', () => {
  it('keeps what the server answers nothing to', () => {
    const state = createSessionState();

    expect(applySentLootMessage(state, { type: 'set-auto-loot', disabledItemIds: [5] })).toBe(true);
    expect(applySentLootMessage(state, { type: 'set-hunt-favorites', huntIds: ['a'] })).toBe(true);
    expect(state.dispatch.disabledLootIds).toEqual([5]);
    expect(state.huntFavorites).toEqual(['a']);
  });

  it('ignores everything else', () => {
    const state = createSessionState();

    expect(applySentLootMessage(state, { type: 'quick-sell-configure', itemId: 1 })).toBe(false);
  });
});
