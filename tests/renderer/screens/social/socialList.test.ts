import { formatLastSeen } from '@renderer/screens/social/formatLastSeen';
import { matchesSearch } from '@renderer/screens/social/matchesSearch';
import { sortFriends } from '@renderer/screens/social/sortFriends';
import { describe, expect, it } from 'vitest';

const friend = (name: string, isOnline: boolean) => ({
  name,
  isOnline,
  level: null,
  vocation: null,
  lastSeenAt: null,
});

describe('the Social screen’s lists', () => {
  it('puts online friends first, each group by name', () => {
    const sorted = sortFriends([
      friend('Dusk', false),
      friend('Cedar', true),
      friend('Aster', false),
    ]);

    expect(sorted.map(({ name }) => name)).toEqual(['Cedar', 'Aster', 'Dusk']);
  });

  it('counts last seen in minutes, hours, then days', () => {
    const now = 10 * 24 * 3_600_000;

    expect(formatLastSeen(now - 30_000, now)).toBe('last seen just now');
    expect(formatLastSeen(now - 5 * 60_000, now)).toBe('last seen 5m ago');
    expect(formatLastSeen(now - 3 * 3_600_000, now)).toBe('last seen 3h ago');
    expect(formatLastSeen(now - 50 * 3_600_000, now)).toBe('last seen 2d ago');
  });

  it('searches whatever the case', () => {
    expect(matchesSearch('Aster', ' ST ')).toBe(true);
    expect(matchesSearch('Aster', 'z')).toBe(false);
  });
});
