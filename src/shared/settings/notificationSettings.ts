/** Settings → Notifications: what happens in the background, its sound and its volume. */

/** The events, in the page's order: what a player away from the game wants to know. */
export const NOTIFICATION_EVENTS = [
  {
    id: 'capacity',
    label: 'Out of capacity',
    description: 'A character can carry no more and heads back to the city.',
  },
  {
    id: 'partyMemberLeft',
    label: 'Party member left the hunt',
    description: 'Someone leaves the hunt, and the party heads back to the city.',
  },
  {
    id: 'died',
    label: 'Death',
    description: 'A character of yours, or a party member, died.',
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
}

export const VOLUME_MIN = 0;
export const VOLUME_MAX = 100;
/** The files a player can choose, by extension: what Chromium plays. */
export const SOUND_EXTENSIONS = ['ogg', 'mp3', 'wav', 'flac', 'opus'] as const;
/** A notification sound is short; anything bigger is a mistake. */
export const MAX_SOUND_BYTES = 5 * 1024 * 1024;

const DEFAULT_EVENT: NotificationEventSettings = {
  isOn: true,
  volume: 100,
  sound: { kind: 'built-in', id: 'information-block' },
};

export const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  masterVolume: 70,
  events: { capacity: DEFAULT_EVENT, partyMemberLeft: DEFAULT_EVENT, died: DEFAULT_EVENT },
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

  const { masterVolume, events } = value as Record<string, unknown>;
  if (!isVolume(masterVolume) || typeof events !== 'object' || events === null) return false;

  const record = events as Record<string, unknown>;
  return NOTIFICATION_EVENTS.every(({ id }) => isEventSettings(record[id]));
}

/** Each wrong field gets its default, each event on its own. */
export function sanitizeNotificationSettings(stored: unknown): NotificationSettings {
  const { masterVolume, events } = Object(stored) as Record<string, unknown>;
  const storedEvents = Object(events) as Record<string, unknown>;
  const sanitized = { ...DEFAULT_NOTIFICATIONS.events };

  for (const { id } of NOTIFICATION_EVENTS) {
    const { isOn, volume, sound } = Object(storedEvents[id]) as Record<string, unknown>;
    sanitized[id] = {
      isOn: typeof isOn === 'boolean' ? isOn : DEFAULT_EVENT.isOn,
      volume: isVolume(volume) ? volume : DEFAULT_EVENT.volume,
      sound: isSoundChoice(sound) ? sound : DEFAULT_EVENT.sound,
    };
  }

  return {
    masterVolume: isVolume(masterVolume) ? masterVolume : DEFAULT_NOTIFICATIONS.masterVolume,
    events: sanitized,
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
  if (reason === 'capacity') return 'capacity';
  if (reason === 'left') return 'partyMemberLeft';
  if (reason === 'died') return 'died';
  return null;
}
