import type { Friend } from '@shared/views/Social';

/** Online first, then offline, each by name, as the game lists them. */
export function sortFriends(friends: Friend[]): Friend[] {
  return friends.toSorted(
    (first, second) =>
      Number(second.isOnline) - Number(first.isOnline) || first.name.localeCompare(second.name),
  );
}
