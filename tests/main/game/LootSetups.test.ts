import { createSessionState } from '@core/session/SessionState';
import { LootFeed } from '@main/game/LootFeed';
import { LootSetups } from '@main/game/LootSetups';
import { describe, expect, it, vi } from 'vitest';

describe('LootFeed', () => {
  it('tells the setup only when a part of it changed', () => {
    const events = { onSetup: vi.fn(), onHunts: vi.fn() };
    const feed = new LootFeed(events);
    const state = createSessionState();

    feed.follow(state);
    feed.follow(state);
    state.dispatch = { ...state.dispatch, disabledLootIds: [1] };
    feed.follow(state);
    feed.end();

    expect(events.onSetup).toHaveBeenCalledTimes(3);
    expect(events.onSetup).toHaveBeenLastCalledWith(null);
    expect(events.onHunts).not.toHaveBeenCalled();
  });
});

describe('LootSetups', () => {
  const setup = (huntId: string) => ({
    huntId,
    preset: { disabledLootIds: [], markedItemIds: [], routes: {}, guildItemIds: [] },
    favoriteHuntIds: [],
    imbuementMaterialIds: [],
    creatureProductIds: [],
  });

  it('prefers our socket, and falls back to the page’s', () => {
    const told: Array<string | null> = [];
    const setups = new LootSetups({
      onSetup: (_slotId, value) => told.push(value?.huntId ?? null),
      onHunts: () => {},
    });

    setups.setSetup('slot-1', 'page', setup('page'));
    setups.setSetup('slot-1', 'own', setup('own'));
    setups.setSetup('slot-1', 'page', null);
    setups.setSetup('slot-1', 'page', setup('later'));
    setups.setSetup('slot-1', 'own', null);

    expect(told).toEqual(['page', 'own', 'later']);
  });
});
