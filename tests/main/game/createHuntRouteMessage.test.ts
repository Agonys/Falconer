import { createHuntRouteMessage } from '@main/game/hunt/createHuntRouteMessage';
import type { HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntRouteView } from '@shared/views/HuntRoute';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

const hunt = (id: string): HuntSummary => ({
  id,
  name: id,
  description: '',
  monsters: [],
  portraitIndex: 0,
  loot: [],
  tiers: [0, 1, 2].map((index) => ({
    index,
    name: `Tier ${index}`,
    monsterCount: 1,
    monsterIndexes: [],
    loot: [],
  })),
  bests: { solo: null, party: null },
});

const HUNTS = ['one', 'two', 'three', 'four', 'five', 'six'].map(hunt);
const stopsOf = (count: number) => HUNTS.slice(0, count).map(({ id }) => ({ huntId: id, tier: 2 }));

function route(changes: Partial<HuntRouteView> = {}): HuntRouteView {
  return {
    stops: stopsOf(5),
    activeIndex: null,
    lap: null,
    leaderName: null,
    leaderRoute: null,
    isPremium: true,
    ...changes,
  };
}

function entry(place: Partial<HuntEntryView['place']> = {}): HuntEntryView {
  return {
    place: { huntId: null, isInCity: true, partyRole: 'none', ...place },
    team: null,
    walkingTo: null,
    leavingAt: null,
  } as HuntEntryView;
}

const start = (view: HuntRouteView, at = entry()) =>
  createHuntRouteMessage(view, at, HUNTS, { type: 'start' });

describe('createHuntRouteMessage', () => {
  it('starts a premium leader’s route from the city or one of its hunts', () => {
    expect(start(route())).toEqual({ type: 'start-hunt-route' });
    expect(start(route(), entry({ partyRole: 'leader' }))).toEqual({ type: 'start-hunt-route' });
    expect(start(route(), entry({ isInCity: false, huntId: 'two' }))).not.toBeNull();
  });

  it('starts nothing the game would refuse', () => {
    expect(start(route({ isPremium: false }))).toBeNull();
    expect(start(route({ stops: stopsOf(4) }))).toBeNull();
    expect(start(route({ activeIndex: 0 }))).toBeNull();
    expect(start(route(), entry({ partyRole: 'member' }))).toBeNull();
    expect(start(route(), entry({ isInCity: false, huntId: 'six' }))).toBeNull();
  });

  it('starts nothing while a hunt is already starting', () => {
    const walkingTo = {} as HuntEntryView['walkingTo'];
    const team = {} as HuntEntryView['team'];

    expect(start(route(), { ...entry(), walkingTo })).toBeNull();
    expect(start(route(), { ...entry(), team })).toBeNull();
  });

  it('saves the whole route, running or not, a running one with five hunts at least', () => {
    const save = { type: 'save', stops: stopsOf(6) } as const;
    expect(createHuntRouteMessage(route(), entry(), HUNTS, save)).toEqual({
      type: 'set-hunt-route',
      stops: stopsOf(6),
    });
    const running = route({ activeIndex: 1 });
    expect(createHuntRouteMessage(running, entry(), HUNTS, save)).not.toBeNull();
    const short = { type: 'save', stops: stopsOf(4) } as const;
    expect(createHuntRouteMessage(running, entry(), HUNTS, short)).toBeNull();
  });

  it('saves no hunt twice, nor one or a difficulty the list lacks', () => {
    for (const stops of [
      [...stopsOf(2), ...stopsOf(1)],
      [{ huntId: 'seven', tier: 0 }],
      [{ huntId: 'one', tier: 3 }],
    ]) {
      const save = { type: 'save', stops } as const;
      expect(createHuntRouteMessage(route(), entry(), HUNTS, save)).toBeNull();
    }
  });

  it('stops only a running route', () => {
    const stop = { type: 'stop' } as const;
    expect(createHuntRouteMessage(route(), entry(), HUNTS, stop)).toBeNull();
    expect(createHuntRouteMessage(route({ activeIndex: 2 }), entry(), HUNTS, stop)).toEqual({
      type: 'stop-hunt-route',
    });
  });
});
