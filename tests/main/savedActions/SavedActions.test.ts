import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Logger } from '@main/logging/Logger';
import { parseSavedActions } from '@main/savedActions/parseSavedActions';
import { SavedActions } from '@main/savedActions/SavedActions';
import { BackedUpJsonFile } from '@main/stores/BackedUpJsonFile';
import type { ActionChange } from '@shared/views/ActionBar';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const CHANGE: ActionChange = {
  action: { kind: 'spell', id: 'test-wave' },
  conditions: [{ subject: 'area', attribute: 'targets', operator: '>=', value: 2, percent: false }],
  isEnabled: true,
  excludedMonsters: [],
};

let dataFolder: string;

function open(): SavedActions {
  const file = join(dataFolder, 'saved-actions.json');

  return new SavedActions(new BackedUpJsonFile(file, parseSavedActions, () => []));
}

beforeEach(() => {
  dataFolder = mkdtempSync(join(tmpdir(), 'falconer-saved-'));
  vi.spyOn(Logger, 'info').mockImplementation(() => {});
  vi.spyOn(Logger, 'debug').mockImplementation(() => {});
});

afterEach(() => {
  rmSync(dataFolder, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('SavedActions', () => {
  it('keeps variants of one action across restarts, and never the same one twice', () => {
    const saved = open();
    saved.add(CHANGE);
    saved.add(CHANGE);
    saved.add({ ...CHANGE, isEnabled: false });

    const reopened = open().list();

    expect(reopened.map(({ isEnabled }) => isEnabled)).toEqual([true, false]);
    expect(new Set(reopened.map(({ key }) => key)).size).toBe(2);
  });

  it('removes only the one asked, on disk too', () => {
    const saved = open();
    saved.add(CHANGE);
    const [first, second] = saved.add({ ...CHANGE, isEnabled: false });
    saved.remove(first.key);

    expect(open().list()).toEqual([second]);
  });

  it('leaves out entries of the file that are no action', () => {
    const kept = { key: 'a', ...CHANGE };
    const file = join(dataFolder, 'saved-actions.json');
    writeFileSync(file, JSON.stringify([kept, { key: 'b' }, CHANGE, null]));

    expect(open().list()).toEqual([kept]);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toHaveLength(4);
  });
});
