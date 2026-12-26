import {
  IN_APP_NOTIFICATION_KINDS,
  type InAppNotificationKind,
} from '@shared/notifications/inAppNotifications';

/** Settings → Notifications: the system's, with sound and volume, and the in-app cards. */

/**
 * The events, in the page's order, each with its own switch and sound: each reason a character
 * heads back to the city (`reason`, as `core/messages/huntReturns.ts` reads it), and the daily
 * reward.
 */
export const NOTIFICATION_EVENTS = [
  {
    id: 'capacity',
    reason: 'capacity',
    label: 'Out of capacity',
    description: 'A character can carry no more loot, and the party heads back.',
    isOnByDefault: true,
  },
  {
    id: 'died',
    reason: 'died',
    label: 'Death',
    description: 'A character of yours, or a party member, died in the hunt.',
    isOnByDefault: true,
  },
  {
    id: 'gold',
    reason: 'gold',
    label: 'Gold nearly out',
    description: 'A character is nearly out of gold and heads back before the purse is empty.',
    isOnByDefault: false,
  },
  {
    id: 'stamina',
    reason: 'stamina',
    label: 'Out of stamina',
    description: 'A character has no stamina left to hunt. It refills while not hunting.',
    isOnByDefault: false,
  },
  {
    id: 'loggedOut',
    reason: 'loggedOut',
    label: 'Left the world',
    description: 'A party member logged off or lost the connection.',
    isOnByDefault: false,
  },
  {
    id: 'removed',
    reason: 'removed',
    label: 'Removed from the party',
    description: 'One of your characters was removed from the party.',
    isOnByDefault: false,
  },
  {
    id: 'routed',
    reason: 'routed',
    label: 'Hunt route ended',
    description: 'The hunt route reached its end, and the party heads back.',
    isOnByDefault: false,
  },
  {
    id: 'youLeft',
    reason: 'youLeft',
    label: 'You left the hunt',
    description: 'You clicked "Leave hunt" on one of your characters.',
    isOnByDefault: false,
  },
  {
    id: 'partyMemberLeft',
    reason: 'left',
    label: 'Party left the hunt',
    description:
      'The party heads back with no reason given: usually a member who is not yours left.',
    isOnByDefault: true,
  },
  {
    id: 'dailyReward',
    reason: 'dailyReward',
    label: 'Daily reward',
    description: 'A character has a training weapon to claim. Once a day for each character.',
    isOnByDefault: false,
  },
] as const;

export type NotificationEventId = (typeof NOTIFICATION_EVENTS)[number]['id'];

/** The sounds that come with the app (renderer/src/assets/sounds), by id → file name. */
export const BUILT_IN_SOUNDS = { 'information-block': 'information-block.ogg' } as const;

export type BuiltInSoundId = keyof typeof BUILT_IN_SOUNDS;

/** A sound: one of the app's, or the player's own file, kept in the data folder's `sounds/`. */
export type SoundChoice =
  | { kind: 'built-in'; id: BuiltInSoundId }
  | {
      kind: 'custom';
      /** Its name in `sounds/`, given by the app. */
      file: string;
      /** The name it had when chosen, to show. */
      name: string;
    };

export interface NotificationEventSettings {
  isOn: boolean;
  /** Whole percents, times the master volume. */
  volume: number;
  sound: SoundChoice;
}

export interface NotificationSettings {
  /** Whole percents: every sound's volume is multiplied by it. */
  masterVolume: number;
  events: Record<NotificationEventId, NotificationEventSettings>;
  /** Whether each kind of in-app notification shows. */
  inApp: Record<InAppNotificationKind, boolean>;
}

export const VOLUME_MIN = 0;
export const VOLUME_MAX = 100;
/** The files a player can choose, by extension: what Chromium plays. */
export const SOUND_EXTENSIONS = ['ogg', 'mp3', 'wav', 'flac', 'opus'] as const;
/** A notification sound is short; anything bigger is a mistake. */
export const MAX_SOUND_BYTES = 5 * 1024 * 1024;

const DEFAULT_IN_APP = Object.fromEntries(
  IN_APP_NOTIFICATION_KINDS.map(({ id }) => [id, true]),
) as Record<InAppNotificationKind, boolean>;
const DEFAULT_VOLUME = 100;
const DEFAULT_SOUND: SoundChoice = { kind: 'built-in', id: 'information-block' };

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  masterVolume: 70,
  events: Object.fromEntries(
    NOTIFICATION_EVENTS.map(({ id, isOnByDefault }) => [
      id,
      { isOn: isOnByDefault, volume: DEFAULT_VOLUME, sound: DEFAULT_SOUND },
    ]),
  ) as Record<NotificationEventId, NotificationEventSettings>,
  inApp: DEFAULT_IN_APP,
};

/** The names the app gives copied sounds: `capacity-1765601234567.ogg`. */
const CUSTOM_FILE_PATTERN = new RegExp(`^[a-zA-Z]+-\\d+\\.(${SOUND_EXTENSIONS.join('|')})$`);
const MAX_NAME_LENGTH = 200;

export function isVolume(value: unknown): value is number {
  return (
    Number.isInteger(value) && (value as number) >= VOLUME_MIN && (value as number) <= VOLUME_MAX
  );
}

export function isCustomSoundFile(value: unknown): value is string {
  return typeof value === 'string' && CUSTOM_FILE_PATTERN.test(value);
}

export function isSoundChoice(value: unknown): value is SoundChoice {
  if (typeof value !== 'object' || value === null) return false;

  const record = value as Record<string, unknown>;
  if (record.kind === 'built-in') return Object.hasOwn(BUILT_IN_SOUNDS, String(record.id));

  return (
    record.kind === 'custom' &&
    isCustomSoundFile(record.file) &&
    typeof record.name === 'string' &&
    record.name.length > 0 &&
    record.name.length <= MAX_NAME_LENGTH
  );
}

function isEventSettings(value: unknown): value is NotificationEventSettings {
  if (typeof value !== 'object' || value === null) return false;

  const { isOn, volume, sound } = value as Record<string, unknown>;
  return typeof isOn === 'boolean' && isVolume(volume) && isSoundChoice(sound);
}

export function isNotificationSettings(value: unknown): value is NotificationSettings {
  if (typeof value !== 'object' || value === null) return false;

  const { masterVolume, events, inApp } = value as Record<string, unknown>;
  if (!isVolume(masterVolume) || typeof events !== 'object' || events === null) return false;
  if (!IN_APP_NOTIFICATION_KINDS.every(({ id }) => typeof Object(inApp)[id] === 'boolean')) {
    return false;
  }

  const record = events as Record<string, unknown>;
  return NOTIFICATION_EVENTS.every(({ id }) => isEventSettings(record[id]));
}

/** Each wrong field gets its default, each event on its own. */
export function sanitizeNotificationSettings(stored: unknown): NotificationSettings {
  const { masterVolume, events, inApp } = Object(stored) as Record<string, unknown>;
  const storedInApp = Object(inApp) as Record<string, unknown>;
  const storedEvents = Object(events) as Record<string, unknown>;
  const sanitized = { ...DEFAULT_NOTIFICATIONS.events };

  for (const { id, isOnByDefault } of NOTIFICATION_EVENTS) {
    const { isOn, volume, sound } = Object(storedEvents[id]) as Record<string, unknown>;
    sanitized[id] = {
      isOn: typeof isOn === 'boolean' ? isOn : isOnByDefault,
      volume: isVolume(volume) ? volume : DEFAULT_VOLUME,
      sound: isSoundChoice(sound) ? sound : DEFAULT_SOUND,
    };
  }

  return {
    masterVolume: isVolume(masterVolume) ? masterVolume : DEFAULT_NOTIFICATIONS.masterVolume,
    events: sanitized,
    inApp: Object.fromEntries(
      IN_APP_NOTIFICATION_KINDS.map(({ id }) => {
        const isOn = storedInApp[id];

        return [id, typeof isOn === 'boolean' ? isOn : DEFAULT_IN_APP[id]];
      }),
    ) as Record<InAppNotificationKind, boolean>,
  };
}

/** What a sound plays at, 0–1: its own volume times the master volume. */
export function soundVolume(masterVolume: number, eventVolume: number): number {
  return (masterVolume / VOLUME_MAX) * (eventVolume / VOLUME_MAX);
}

/** The name a sound is shown with: its file's. */
export function soundName(sound: SoundChoice): string {
  return sound.kind === 'built-in' ? BUILT_IN_SOUNDS[sound.id] : sound.name;
}

/** Which event a "heading back to the city" line is, if any (core/messages/huntReturns.ts). */
export function notificationEventFor(reason: string): NotificationEventId | null {
  return NOTIFICATION_EVENTS.find((event) => event.reason === reason)?.id ?? null;
}
