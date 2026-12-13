import type { HuntReturn } from '@core/session/SessionState';
import {
  GATHER_MS,
  HuntReturnNotices,
  type HuntReturnNotification,
} from '@main/notifications/HuntReturnNotices';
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

function leaving(name: string): HuntReturn {
  return {
    reason: 'left',
    name,
    text: `${name} is leaving the hunt — heading back to the city.`,
    count: 1,
  };
}

describe('HuntReturnNotices', () => {
  let shown: HuntReturnNotification[];
  let isLeavingOn = true;
  let notices: HuntReturnNotices;

  beforeEach(() => {
    vi.useFakeTimers();
    isLeavingOn = true;
    shown = [];
    notices = new HuntReturnNotices(
      (notification) => shown.push(notification),
      (eventId) => eventId !== 'partyMemberLeft' || isLeavingOn,
    );
  });

  afterEach(() => vi.useRealTimers());

  it('tells a return once the party had time to hear of it', () => {
    notices.add('1', 'Agonys', DIED, 'Falcon Bastion');

    vi.advanceTimersByTime(GATHER_MS - 1);
    expect(shown).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(shown).toEqual([
      {
        title: 'Heading back to the city',
        body: 'Agonys died — heading back to the city. · Falcon Bastion',
        slotId: '1',
        eventId: 'died',
      },
    ]);
  });

  it('makes the line four of your characters get one notification', () => {
    for (const [slotId, name] of [
      ['1', 'Agonys'],
      ['2', 'Bravo'],
      ['3', 'Charlie'],
      ['4', 'Delta'],
    ]) {
      notices.add(slotId, name, DIED, 'Falcon Bastion');
    }
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(1);
    expect(shown[0]?.body).toBe('Agonys died — heading back to the city. · Falcon Bastion');
  });

  it("names who a line without a name is about, over others' word that they leave", () => {
    notices.add('2', 'Bravo', leaving('Agonys'), null);
    notices.add('1', 'Agonys', CAPACITY, null);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown[0]?.body).toBe('Agonys: Out of capacity — heading back to the city.');
  });

  it('tells someone leaving when nothing says why', () => {
    notices.add('2', 'Bravo', leaving('Agonys'), null);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown[0]?.body).toBe('Agonys is leaving the hunt — heading back to the city.');
  });

  it.each(['routed', 'gold', 'stamina'])('says nothing for a return by %s', (reason) => {
    notices.add('1', 'Agonys', { ...CAPACITY, reason, text: 'Heading back.' }, null);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([]);
  });

  it('says nothing for an event turned off in Settings', () => {
    isLeavingOn = false;
    notices.add('2', 'Bravo', leaving('Agonys'), null);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toEqual([]);
  });

  it('tells the same line again in a later moment', () => {
    notices.add('1', 'Agonys', DIED, null);
    vi.advanceTimersByTime(GATHER_MS);
    notices.add('1', 'Agonys', { ...DIED, count: 2 }, null);
    vi.advanceTimersByTime(GATHER_MS);

    expect(shown).toHaveLength(2);
  });
});
