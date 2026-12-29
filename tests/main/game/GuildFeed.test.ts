import { createSessionState } from '@core/session/SessionState';
import { GuildFeed } from '@main/game/guild/GuildFeed';
import type { GuildView } from '@shared/views/Guild';
import { createGuild } from '@tests/core/guild/guildInfo';
import { describe, expect, it } from 'vitest';

function startFeed(ownName = 'aster') {
  const views: (GuildView | null)[] = [];
  const feed = new GuildFeed(ownName, (view) => views.push(view));

  return { feed, views };
}

describe('GuildFeed', () => {
  it('says nothing before the game told of a guild, and once per change after', () => {
    const { feed, views } = startFeed();
    const state = createSessionState();
    feed.follow(state);
    expect(views).toEqual([]);

    state.isGuildKnown = true;
    state.guild = { expeditions: null, details: createGuild() };
    feed.follow(state);
    // The guild kills: the expeditions are the character sheet's to tell.
    state.guild = { ...state.guild, expeditions: { endsAt: 1, assignments: [] } };
    feed.follow(state);
    expect(views).toHaveLength(1);

    state.guildBonusPercent = 4;
    feed.follow(state);
    expect(views).toHaveLength(2);
    expect(views[1]?.guild?.bonusPercent).toBe(4);

    feed.end();
    expect(views[2]).toBeNull();
  });

  it('builds a view that threw again at the next message', () => {
    const { feed, views } = startFeed();
    const state = createSessionState();
    state.isGuildKnown = true;
    state.guild = { expeditions: null, details: createGuild() };
    feed.follow(state);

    // A newer guild that can't be built until it is mended, in the same object.
    const details = createGuild();
    const { members } = details;
    Object.assign(details, { members: null });
    state.guild = { expeditions: null, details };
    expect(() => feed.follow(state)).toThrow();

    Object.assign(details, { members });
    feed.follow(state);

    expect(views).toHaveLength(2);
  });

  it('shows what the rank lets the character do', () => {
    const viewFor = (rankLevel: number, ownName: string) => {
      const { feed } = startFeed(ownName);
      const details = createGuild({ yourRankLevel: rankLevel });
      feed.follow({
        ...createSessionState(),
        isGuildKnown: true,
        guild: { expeditions: null, details },
      });

      return feed.view?.guild;
    };

    const leader = viewFor(2, 'Aster');
    expect(leader?.members.map(({ actions }) => actions)).toEqual([
      [],
      ['demote', 'hand-over', 'kick'],
      ['promote', 'hand-over', 'kick'],
    ]);
    expect(leader?.nextSlot).toMatchObject({ gold: 1_250_000, canUnlock: true });
    expect(
      leader?.offerings?.altars.map(({ isLocked, canActivate }) => [isLocked, canActivate]),
    ).toEqual([
      [false, true],
      [true, false],
    ]);

    const member = viewFor(0, 'Cedar');
    expect(member?.members.every(({ actions }) => actions.length === 0)).toBe(true);
    expect(member?.nextSlot?.canUnlock).toBe(false);
    expect(member?.offerings?.altars[0]).toMatchObject({ canReroll: false, canActivate: false });
  });

  it('marks what the open altars ask for, not the locked ones', () => {
    const { feed } = startFeed();
    const state = createSessionState();
    state.isGuildKnown = true;
    const details = createGuild();
    const offerings = details.offerings;
    const [leaf] = offerings?.ownItems ?? [];
    const locked = offerings?.altars[1];
    if (!offerings || !leaf || !locked) throw new Error('the guild has no offerings');
    // A product the character holds that only the locked altar asks for.
    offerings.ownItems = [leaf, { ...leaf, itemId: 200 }];
    locked.items = locked.items.map((item) => ({ ...item, itemId: 200 }));
    state.guild = { expeditions: null, details };
    feed.follow(state);

    expect(feed.view?.guild?.offerings).toMatchObject({
      ownItems: [
        { itemId: 100, count: 20, inBank: 500, isAskedFor: true },
        { itemId: 200, isAskedFor: false },
      ],
      altars: [{ items: [{ gathered: 500, isCovered: true }, { gathered: 500 }] }, {}],
    });
  });
});
