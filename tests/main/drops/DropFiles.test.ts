import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DropFiles } from '@main/drops/DropFiles';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let folder: string;
const path = (name: string) => join(folder, name);
const read = (name: string) => readFileSync(path(name), 'utf8');
const readJson = (name: string) => JSON.parse(read(name));
const load = () => new DropFiles(folder).load();

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'drop-files-'));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const LEGACY = JSON.stringify({
  characters: [
    {
      character: 'Ana',
      lastDropAt: 200,
      allTime: [
        { itemId: 7, rarity: 'rare', count: 3 },
        { itemId: 7, rarity: 'common', count: 4 },
        { itemId: 7, rarity: null, count: 1 },
        { itemId: 3031, rarity: null, count: 74_289 },
        { itemId: 9, rarity: 'uncommon', count: 2 },
      ],
      hunt: [{ itemId: 7, rarity: 'rare', count: 1 }],
    },
    { character: 'Bo', lastDropAt: 100, allTime: [{ itemId: 7, rarity: 'very-rare', count: 5 }] },
  ],
  recent: [{ itemId: 9, rarity: 'semi-rare', count: 1, character: 'Ana', at: 200 }],
  items: {
    7: { stats: { name: 'gem', slot: 'ring', attack: 0 }, npcValue: 50 },
    3031: { stats: { name: 'gold coin' }, npcValue: 1 },
    11: { stats: { name: 'never counted' }, npcValue: 1 },
  },
  creatureProductIds: [7, 100],
  imbuementMaterialIds: [7],
});

describe('DropFiles', () => {
  it('converts the old file into counts and catalog, and keeps it aside as it was', () => {
    writeFileSync(path('drop-history.json'), LEGACY);
    const data = load();

    expect(readJson('drop-history.json')).toEqual({
      Ana: { 7: 8, 9: 2, 3031: 74_289 },
      Bo: { 7: 5 },
    });
    expect(readJson('item-catalog.json')).toEqual({
      7: {
        name: 'gem',
        rarity: 'rare',
        price: 50,
        slot: 'ring',
        isCreatureProduct: true,
        isImbuementMaterial: true,
      },
      9: { name: null, rarity: 'semi-rare', price: null, slot: null },
      3031: { name: 'gold coin', rarity: null, price: 1, slot: null },
    });
    expect(read('drop-history.before-conversion.json')).toBe(LEGACY);
    expect(load()).toEqual(data);
    expect(read('drop-history.before-conversion.json')).toBe(LEGACY);
  });

  it('falls back to the copy, keeping the file it could not read', () => {
    new DropFiles(folder).saveCounts({ Ana: { 7: 2 } });
    writeFileSync(path('drop-history.json'), '{"Ana": {');

    expect(load().counts).toEqual({ Ana: { 7: 2 } });
    const aside = readdirSync(folder).find((name) => name.includes('unreadable'));
    expect(aside && read(aside)).toBe('{"Ana": {');
    expect(load().counts).toEqual({ Ana: { 7: 2 } });
  });

  it('starts empty with nothing readable, destroying neither file', () => {
    writeFileSync(path('drop-history.json'), '{"Ana": {"7": "many"}}');
    writeFileSync(path('drop-history.json.bak'), 'junk');
    const files = new DropFiles(folder);

    expect(files.load().counts).toEqual({});
    files.saveCounts({ Bo: { 1: 1 } });
    const kept = readdirSync(folder).filter((name) => name.includes('unreadable'));
    expect(kept.map(read).sort()).toEqual(['junk', '{"Ana": {"7": "many"}}']);
  });
});
