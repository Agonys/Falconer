import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStores } from '@main/stores/createStores';
import { writeFirstSettings } from '@main/stores/writeFirstSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let folder: string;
const write = (name: string, text: string) => writeFileSync(join(folder, name), text);

/** One start of the app: whether the daily reward's notification is on. */
function start(): boolean {
  const { settings } = createStores(folder);
  writeFirstSettings(folder, settings);

  return settings.load().notifications.events.dailyReward.isOn;
}

/** A settings.json as released versions wrote it, without a choice for the daily reward. */
function withoutDailyReward(version: number): string {
  const { dailyReward: _dailyReward, ...events } = DEFAULT_APP_SETTINGS.notifications.events;
  const notifications = { ...DEFAULT_APP_SETTINGS.notifications, events };

  return JSON.stringify({ version, ...DEFAULT_APP_SETTINGS, notifications });
}

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'first-settings-'));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

describe('the daily reward notification', () => {
  it('is off for a new install, also once it has a workspace.json', () => {
    expect(start()).toBe(false);
    write('workspace.json', '{}');

    expect(start()).toBe(false);
  });

  it('stays on for a player who never had a settings.json', () => {
    write('workspace.json', '{}');

    expect(start()).toBe(true);
    expect(existsSync(join(folder, 'settings.json'))).toBe(true);
    expect(start()).toBe(true);
  });

  it.each([0, 1])('stays on in a version %i file without a value', (version) => {
    write('settings.json', withoutDailyReward(version));

    expect(start()).toBe(true);
  });

  it("keeps a player's own choice", () => {
    const stored = JSON.parse(withoutDailyReward(1));
    stored.notifications.events.dailyReward = { isOn: false };
    write('settings.json', JSON.stringify(stored));

    expect(start()).toBe(false);
  });

  it('is off when settings.json is damaged and has no copy, at later starts too', () => {
    write('workspace.json', '{}');
    write('settings.json', '{ damaged');

    expect(start()).toBe(false);
    expect(start()).toBe(false);
  });

  it("takes the copy's value when settings.json is damaged", () => {
    write('settings.json', '{ damaged');
    write('settings.json.bak', withoutDailyReward(1));

    expect(start()).toBe(true);
    expect(JSON.parse(readFileSync(join(folder, 'settings.json.bak'), 'utf8')).version).toBe(1);
  });
});
