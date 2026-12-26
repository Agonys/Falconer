import { createHuntActionMessage } from '@main/game/hunt/createHuntActionMessage';
import type { HuntEntryView, HuntPlace } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

const hunt: HuntSummary = {
  id: 'rat-hunt',
  name: 'Rats',
  description: '',
  monsters: [],
  portraitIndex: 0,
  loot: [],
  tiers: [
    { index: 0, name: 'Cautious', monsterCount: 2, monsterIndexes: [], loot: [] },
    { index: 1, name: 'Bold', isClosed: true, monsterCount: 5, monsterIndexes: [], loot: [] },
  ],
  bests: { solo: null, party: null },
};
const choice = { huntId: 'rat-hunt', tier: 0 };

function viewAt(place: Partial<HuntPlace>, fields: Partial<HuntEntryView> = {}): HuntEntryView {
  return {
    place: { huntId: null, isInCity: true, partyRole: 'none', ...place },
    partyInvite: null,
    transferOffer: null,
    team: null,
    walkingTo: null,
    leavingAt: null,
    refusal: null,
    costsOffer: null,
    kickVote: null,
    raisedAt: {
      partyInvite: 0,
      transferOffer: 0,
      team: 0,
      walkingTo: 0,
      leavingAt: 0,
      refusal: 0,
      costsOffer: 0,
      kickVote: 0,
    },
    ...fields,
  };
}

describe('createHuntActionMessage', () => {
  it('starts alone, and with the team for a party leader', () => {
    expect(createHuntActionMessage(viewAt({}), hunt, 0, 'start')).toEqual({
      type: 'start-hunt',
      ...choice,
    });
    expect(createHuntActionMessage(viewAt({ partyRole: 'leader' }), hunt, 0, 'start')).toEqual({
      type: 'start-hunt',
      ...choice,
      withTeam: true,
    });
  });

  it('changes the hunt from inside another one', () => {
    const inside = viewAt({ huntId: 'troll-hunt', isInCity: false, partyRole: 'leader' });

    expect(createHuntActionMessage(inside, hunt, 0, 'change')).toEqual({
      type: 'change-hunt',
      ...choice,
    });
  });

  it.each(['none', 'leader', 'member'] as const)('leaves the hunt it is in (%s)', (partyRole) => {
    const here = viewAt({ huntId: 'rat-hunt', isInCity: false, partyRole });

    expect(createHuntActionMessage(here, hunt, 1, 'leave')).toEqual({ type: 'leave-hunt' });
    expect(createHuntActionMessage({ ...here, leavingAt: 1 }, hunt, 1, 'leave')).toBeNull();
  });

  it('does not leave on a click made while the button said something else', () => {
    const here = viewAt({ huntId: 'rat-hunt', isInCity: false });

    expect(createHuntActionMessage(here, hunt, 0, 'change')).toBeNull();
    expect(createHuntActionMessage(here, hunt, 0, 'start')).toBeNull();
  });

  it.each([
    ['a party member', viewAt({ partyRole: 'member' }), 0],
    ['somewhere that is no hunt', viewAt({ isInCity: false }), 0],
    ['a closed difficulty', viewAt({}), 1],
    ['a hunt already starting', viewAt({}, { walkingTo: choice }), 0],
    ['already leaving', viewAt({ huntId: 'troll-hunt', isInCity: false }, { leavingAt: 1 }), 0],
  ])('sends nothing for %s', (_, view, tier) => {
    expect(
      createHuntActionMessage(view, hunt, tier, view.place.huntId ? 'change' : 'start'),
    ).toBeNull();
  });
});
