import type { Migration } from './Migration';

/**
 * The daily reward's notification was on by default up to version 1: a file from then without a
 * choice of its own keeps it on.
 */
const keepDailyRewardOn: Migration = (stored) => {
  const notifications = Object(stored.notifications);
  const events = Object(notifications.events);
  const dailyReward = Object(events.dailyReward);
  if (typeof dailyReward.isOn === 'boolean') return stored;

  return {
    ...stored,
    notifications: {
      ...notifications,
      events: { ...events, dailyReward: { ...dailyReward, isOn: true } },
    },
  };
};

/**
 * A renamed or moved key goes here, as one more entry at the end of its file's list: the entry's
 * index is the version it reads. Never change or remove an entry that has been released.
 */
export const SETTINGS_MIGRATIONS: readonly Migration[] = [
  // 0 → 1: files from before the version, same fields.
  (stored) => stored,
  // 1 → 2: the daily reward's notification is off by default only for new installs.
  keepDailyRewardOn,
];

export const WORKSPACE_MIGRATIONS: readonly Migration[] = [
  // 0 → 1: files from before the version, same fields.
  (stored) => stored,
];
