import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createStores } from '@main/stores/createStores';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { DEFAULT_WORKSPACE_PREFERENCES } from '@shared/workspace/WorkspacePreferences';
import { createTemporaryFolder } from '@tests/support/createTemporaryFolder';
import { beforeEach, describe, expect, it } from 'vitest';

const MONSTER = { id: 'rat', name: 'Rat', outfitId: 1, outfitColors: null, isFavourite: true };

/** workspace.json as released versions up to 0.70 wrote it: no version, lists by slot. */
const TODAYS_WORKSPACE = {
  ...DEFAULT_WORKSPACE_PREFERENCES,
  layoutId: 'grid',
  trackedMonsters: { 'character-slot-1': [MONSTER] },
  staticLayoutCharacterIds: ['character-slot-1'],
};
const TODAYS_SETTINGS = {
  ...DEFAULT_APP_SETTINGS,
  general: { askBeforeClosing: false, lowEndDeviceMode: true },
};

let folder: string;
const write = (name: string, value: unknown) =>
  writeFileSync(join(folder, name), JSON.stringify(value, null, 2));
const readJson = (name: string) => JSON.parse(readFileSync(join(folder, name), 'utf8'));
const originals = (name: string) =>
  readdirSync(folder)
    .filter((file) => file.startsWith(`${name}.original-`))
    .map(readJson);

beforeEach(() => {
  folder = createTemporaryFolder();
});

describe("createStores: reading today's files", () => {
  it('reads workspace.json whole, and saves it with a version, keeping the original', () => {
    write('workspace.json', TODAYS_WORKSPACE);
    const { workspace } = createStores(folder);

    expect(workspace.load()).toEqual(TODAYS_WORKSPACE);
    workspace.save(workspace.load());

    expect(readJson('workspace.json')).toEqual({ version: 1, ...TODAYS_WORKSPACE });
    expect(originals('workspace.json')).toEqual([TODAYS_WORKSPACE]);
  });

  it('reads settings.json whole, keeping the original', () => {
    write('settings.json', TODAYS_SETTINGS);

    expect(createStores(folder).settings.load()).toEqual(TODAYS_SETTINGS);
    expect(originals('settings.json')).toEqual([TODAYS_SETTINGS]);
  });

  it('drops one invalid tracked monster only, keeping the original', () => {
    const trackedMonsters = {
      Aldric: [MONSTER, { id: 'broken' }],
      Brynja: [MONSTER],
      Corvin: 'broken',
    };
    const stored = { version: 1, ...DEFAULT_WORKSPACE_PREFERENCES, trackedMonsters };
    write('workspace.json', stored);

    expect(createStores(folder).workspace.load().trackedMonsters).toEqual({
      Aldric: [MONSTER],
      Brynja: [MONSTER],
    });
    expect(originals('workspace.json')).toEqual([stored]);
  });
});

describe('createStores: the Character layouts', () => {
  const layouts = { '24': { overview: { x: 0, y: 0, w: 8 } } };

  it('keeps sync and every layout over a restart', () => {
    const saved = {
      ...DEFAULT_WORKSPACE_PREFERENCES,
      characterLayouts: layouts,
      ownCharacterLayouts: { Aldric: layouts, Brynja: {} },
      isCharacterLayoutSynced: true,
    };
    createStores(folder).workspace.save(saved);

    expect(createStores(folder).workspace.load()).toEqual(saved);
  });

  it('starts unsynced on a file from before, keeping its layout', () => {
    write('workspace.json', { version: 1, characterLayouts: layouts });

    expect(createStores(folder).workspace.load()).toEqual({
      ...DEFAULT_WORKSPACE_PREFERENCES,
      characterLayouts: layouts,
    });
  });

  it("drops one character's invalid layout only", () => {
    const ownCharacterLayouts = { Aldric: layouts, Brynja: 'broken' };
    write('workspace.json', {
      version: 1,
      ...DEFAULT_WORKSPACE_PREFERENCES,
      ownCharacterLayouts,
    });

    expect(createStores(folder).workspace.load().ownCharacterLayouts).toEqual({ Aldric: layouts });
  });
});
