import type { HuntReturn } from '@core/session/SessionState';
import type { AppNotification } from '@main/notifications/AppNotification';
import { GATHER_MS, HuntReturnNotices, REPEAT_MS } from '@main/notifications/HuntReturnNotices';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const DIED: HuntReturn = {
  reason: 'died',
  name: 'Agonys',
  text: 'Agonys died — heading back to the city.',
  count: 1,
};
const CAPACITY: HuntReturn = {
  reason: 'capacity',
  name: null,
  text: 'Out of capacity — heading back to the city.',
  count: 1,
};
const GOLD: HuntReturn = {
  reason: 'gold',
  name: null,
  text: 'Gold is nearly out — heading back to the city before the purse is empty.',
  count: 1,
};

function leaving(name: string): HuntReturn {
  return {
    reason: 'left',
    name,
    text: `${name} is leaving the hunt — heading back to the city.`,
    count: 1,
  };
}

describe('HuntReturnNotices', () => {
  let shown: AppNotification[];
  let turnedOff: Set<string>;
  let notices: HuntReturnNotices;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 21, 3, 15));
    turnedOff = new Set(['gold', 'stamina', 'routed']);
    shown = [];
    notices = new HuntReturnNotices(
      (notification) => shown.push(notification),
      (eventId) => !turnedOff.has(eventId),
    );
  });

  afterEach(() => vi.useRealTimers());

  it('tells a return once the party had time to hear of it, with the time it started', () => {
    notices.add('1', 'Agonys', DIED);

    vi.advanceTimersByTime(GATHER_MS - 1);
    expect(shown).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(shown).toEqual([
      { title: 'Returning to city', body: 'Agonys died\n21:03', slotId: '1', eventId: 'died' },
    ]);
  });

  it('makes the line four of your characters get one notification', () => {
    for (const [slotId, name] of [
      ['1', 'Agonys'],
      ['2', 'Bravo'],
      ['3', 'Charlie'],
      ['4', 'Delta'],
    ]) {
      notices.add(slotId, name, DIED);
    }
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(1);
    expect(shown[0]?.body).toBe('Agonys died\n21:03');
  });

  it("tells only the cause, not the others' word that they leave (names shuffled)", () => {
    notices.add('1', 'Sekional', leaving('Agonys'));
    notices.add('2', 'Agonys', leaving('Griceus'));
    notices.add('4', 'Sekional', CAPACITY);
    notices.add('3', 'Griceus', leaving('Soul'));
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([
      {
        title: 'Returning to city',
        body: 'Sekional is out of capacity\n21:03',
        slotId: '4',
        eventId: 'capacity',
      },
    ]);
  });

  it('says nothing when the cause is turned off, even if leaving is on', () => {
    turnedOff.add('capacity');
    notices.add('2', 'Bravo', leaving('Agonys'));
    notices.add('1', 'Agonys', CAPACITY);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([]);
  });

  it('says nothing for a return by gold while it is off, though the others leave', () => {
    notices.add('2', 'Bravo', leaving('Charlie'));
    notices.add('1', 'Agonys', GOLD);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([]);
  });

  it('tells the party left, naming nobody, when nothing says why', () => {
    notices.add('2', 'Bravo', leaving('Agonys'));
    notices.add('3', 'Charlie', leaving('Bravo'));
    notices.add('4', 'Delta', leaving('Charlie'));
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(1);
    expect(shown[0]?.body).toBe('The party left the hunt\n21:03');
  });

  it.each(['routed', 'gold', 'stamina'])(
    'says nothing for a return by %s while it is off',
    (reason) => {
      notices.add('1', 'Agonys', { ...CAPACITY, reason, text: 'Heading back.' });
      vi.advanceTimersByTime(GATHER_MS);

      expect(shown).toEqual([]);
    },
  );

  it('says nothing for an event turned off in Settings', () => {
    turnedOff.add('partyMemberLeft');
    notices.add('2', 'Bravo', leaving('Agonys'));
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([]);
  });

  it('drops the "Out of capacity" the server says again on arriving in the city', () => {
    notices.add('2', 'Agonys', CAPACITY);
    notices.add('1', 'Sekional', leaving('Griceus'));
    vi.advanceTimersByTime(5104);
    notices.add('2', 'Agonys', { ...CAPACITY, count: 2 });
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(1);
  });

  it('tells the same line again in a later return', () => {
    notices.add('1', 'Agonys', DIED);
    vi.advanceTimersByTime(REPEAT_MS);
    notices.add('1', 'Agonys', { ...DIED, count: 2 });
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(2);
  });
});

describe('HuntReturnNotices, each reason', () => {
  let shown: AppNotification[];
  let notices: HuntReturnNotices;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 21, 3, 15));
    shown = [];
    notices = new HuntReturnNotices(
      (notification) => shown.push(notification),
      () => true,
    );
  });

  afterEach(() => vi.useRealTimers());

  it.each([
    { reason: 'gold', name: null, body: 'Agonys is nearly out of gold' },
    { reason: 'stamina', name: null, body: 'Agonys is out of stamina' },
    { reason: 'loggedOut', name: 'Soul', body: 'Soul left the world' },
    { reason: 'removed', name: null, body: 'Agonys was removed from the party' },
    { reason: 'youLeft', name: 'Agonys', body: 'Agonys left the hunt' },
  ])('tells $reason as "$body"', ({ reason, name, body }) => {
    notices.add('1', 'Agonys', { reason, name, text: 'Heading back.', count: 1 });
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown[0]?.body).toBe(`${body}\n21:03`);
  });

  it('tells your own "Leave hunt" over the shuffled leaving lines of the others', () => {
    notices.add('3', 'Griceus', { reason: 'youLeft', name: 'Griceus', text: 'x', count: 1 });
    notices.add('4', 'Soul', leaving('Sekional'));
    notices.add('1', 'Sekional', leaving('Agonys'));
    notices.add('2', 'Agonys', leaving('Griceus'));
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([
      {
        title: 'Returning to city',
        body: 'Griceus left the hunt\n21:03',
        slotId: '3',
        eventId: 'youLeft',
      },
    ]);
  });

  it('says the route ended once, though every character got it', () => {
    for (const name of ['Agonys', 'Bravo']) {
      notices.add('1', name, { reason: 'routed', name: null, text: 'x', count: 1 });
    }
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown[0]?.body).toBe('The hunt route ended\n21:03');
  });
});
