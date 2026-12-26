import {
  DEFAULT_NOTIFICATIONS,
  notificationEventFor,
  sanitizeNotificationSettings,
  soundName,
  soundVolume,
} from '@shared/settings/notificationSettings';
import { describe, expect, it } from 'vitest';

describe('soundVolume', () => {
  it.each([
    { master: 100, own: 100, volume: 1 },
    { master: 50, own: 100, volume: 0.5 },
    { master: 50, own: 50, volume: 0.25 },
    { master: 0, own: 100, volume: 0 },
  ])('plays $own % at master $master % as $volume', ({ master, own, volume }) => {
    expect(soundVolume(master, own)).toBe(volume);
  });
});

describe('sanitizeNotificationSettings', () => {
  it('gives each wrong field its default and keeps the rest', () => {
    const stored = {
      masterVolume: 'loud',
      events: { capacity: { isOn: false, volume: 300, sound: { kind: 'built-in', id: 'nope' } } },
      inApp: { levelUp: false, skillUp: 'yes' },
    };

    expect(sanitizeNotificationSettings(stored)).toEqual({
      masterVolume: DEFAULT_NOTIFICATIONS.masterVolume,
      events: {
        ...DEFAULT_NOTIFICATIONS.events,
        capacity: { ...DEFAULT_NOTIFICATIONS.events.capacity, isOn: false },
      },
      inApp: { levelUp: false, skillUp: true },
    });
  });

  it('gives the defaults for nothing stored', () => {
    expect(sanitizeNotificationSettings(undefined)).toEqual(DEFAULT_NOTIFICATIONS);
  });
});

describe('notificationEventFor', () => {
  it.each([
    { reason: 'capacity', event: 'capacity' },
    { reason: 'left', event: 'partyMemberLeft' },
    { reason: 'died', event: 'died' },
    { reason: 'gold', event: 'gold' },
    { reason: 'youLeft', event: 'youLeft' },
    { reason: 'heading somewhere', event: null },
  ])('makes $reason $event', ({ reason, event }) => {
    expect(notificationEventFor(reason)).toBe(event);
  });
});

describe('soundName', () => {
  it("shows a built-in sound's file and a custom one's chosen name", () => {
    expect(soundName({ kind: 'built-in', id: 'information-block' })).toBe('information-block.ogg');
    expect(soundName({ kind: 'custom', file: 'died-1.ogg', name: 'alarm.mp3' })).toBe('alarm.mp3');
  });
});

describe('DEFAULT_NOTIFICATIONS', () => {
  it('turns on only the returns that were on before each had its own switch', () => {
    const on = Object.entries(DEFAULT_NOTIFICATIONS.events).filter(([, event]) => event.isOn);
    expect(on.map(([id]) => id).sort()).toEqual(['capacity', 'died', 'partyMemberLeft']);
  });
});
