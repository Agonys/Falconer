import { defineHandler } from '@core/messages/defineHandler';
import { isSocialRefusal } from '@core/social/isSocialRefusal';
import type { Friend } from '@core/social/Social';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

type FriendUpdate = Pick<Friend, 'name' | 'isOnline' | 'level' | 'vocation' | 'lastSeenAt'>;

/** An entry of `vip-list`, or a `vip-status`; null when a field isn't as expected. */
function readFriend(value: unknown): FriendUpdate | null {
  if (!isRecord(value)) return null;

  const { name, online, level, vocation, lastSeenAt } = value;
  if (!isString(name) || typeof online !== 'boolean') return null;
  if (level !== undefined && !isFiniteNumber(level)) return null;
  if (vocation !== undefined && !isString(vocation)) return null;
  if (lastSeenAt !== undefined && !isFiniteNumber(lastSeenAt)) return null;

  return {
    name,
    isOnline: online,
    level: level ?? null,
    vocation: vocation ?? null,
    lastSeenAt: lastSeenAt ?? null,
  };
}

/** The whole friends list: at login, and after every `vip-add` and `vip-remove`. */
export const vipList = defineHandler('vip-list', (message, state) => {
  if (!Array.isArray(message.entries)) return false;

  const friends = message.entries.map(readFriend);
  if (!friends.every((friend) => friend !== null)) return false;

  state.social = { ...state.social, friends };
});

/** One friend came or went; what it leaves out stays, as in the game's own list. */
export const vipStatus = defineHandler('vip-status', (message, state) => {
  const update = readFriend(message);
  const { friends } = state.social;
  if (!update) return false;
  if (!friends?.some((friend) => friend.name === update.name)) return;

  const updated = friends.map((friend) => {
    if (friend.name !== update.name) return friend;

    return {
      name: friend.name,
      isOnline: update.isOnline,
      level: update.level ?? friend.level,
      vocation: update.vocation ?? friend.vocation,
      lastSeenAt: update.isOnline ? null : (update.lastSeenAt ?? friend.lastSeenAt),
    };
  });
  state.social = { ...state.social, friends: updated };
});

export const ignoreList = defineHandler('ignore-list', (message, state) => {
  const { names } = message;
  if (!Array.isArray(names) || !names.every(isString)) return false;

  state.social = { ...state.social, ignored: names };
});

export const socialRefused = defineHandler('system-message', (message, state) => {
  const { text, template } = message;
  if (!isString(text) || !isSocialRefusal(text, isString(template) ? template : undefined)) return;

  const count = (state.social.refusal?.count ?? 0) + 1;
  state.social = { ...state.social, refusal: { text, count } };
});
