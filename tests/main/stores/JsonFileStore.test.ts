import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Logger } from '@main/logging/Logger';
import { JsonFileStore } from '@main/stores/JsonFileStore';
import type { Migration } from '@main/stores/Migration';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

interface Counter {
  count: number;
}

const DEFAULT_COUNTER: Counter = { count: 0 };

function sanitizeCounter(stored: unknown): Counter {
  const { count } = Object(stored) as Record<string, unknown>;

  return { count: typeof count === 'number' ? count : DEFAULT_COUNTER.count };
}

let dataFolder: string;

beforeEach(() => {
  dataFolder = mkdtempSync(join(tmpdir(), 'falconer-store-'));
});

afterEach(() => {
  rmSync(dataFolder, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('JsonFileStore', () => {
  describe('load', () => {
    it('gives the defaults on a first start, without a warning', () => {
      const warn = vi.spyOn(Logger, 'warn');
      const store = new JsonFileStore(join(dataFolder, 'counter.json'), sanitizeCounter);

      expect(store.load()).toEqual(DEFAULT_COUNTER);
      expect(warn).not.toHaveBeenCalled();
    });

    it('gives the defaults and warns when the file is not valid JSON', () => {
      const warn = vi.spyOn(Logger, 'warn');
      const file = join(dataFolder, 'counter.json');
      writeFileSync(file, '{ "count": 3');
      const store = new JsonFileStore(file, sanitizeCounter);

      expect(store.load()).toEqual(DEFAULT_COUNTER);
      expect(warn).toHaveBeenCalled();
    });

    it('gives back what was saved', () => {
      const store = new JsonFileStore(join(dataFolder, 'counter.json'), sanitizeCounter);
      store.save({ count: 7 });
      expect(store.load()).toEqual({ count: 7 });
    });
  });

  describe('save', () => {
    it('creates the data folder when it does not exist yet', () => {
      const file = join(dataFolder, 'first-start', 'counter.json');
      new JsonFileStore(file, sanitizeCounter).save({ count: 1 });
      expect(existsSync(file)).toBe(true);
    });

    it('leaves no temporary file behind', () => {
      new JsonFileStore(join(dataFolder, 'counter.json'), sanitizeCounter).save({ count: 1 });
      expect(readdirSync(dataFolder).sort()).toEqual(['counter.json', 'counter.json.bak']);
    });
  });
});

describe('JsonFileStore: what the file held is never lost', () => {
  const open = (migrations?: Migration[]) =>
    new JsonFileStore(join(dataFolder, 'counter.json'), sanitizeCounter, migrations);
  const write = (text: string, name = 'counter.json') =>
    writeFileSync(join(dataFolder, name), text);
  const read = (name: string) => readFileSync(join(dataFolder, name), 'utf8');
  const namesWith = (part: string) => readdirSync(dataFolder).filter((name) => name.includes(part));

  it.each(['{ "count": 3', '', '[3]', 'null'])('sets the damaged file %j aside', (text) => {
    write(text);

    const store = open();
    expect(store.load()).toEqual(DEFAULT_COUNTER);
    store.save({ count: 1 });

    expect(namesWith('.unreadable-').map(read)).toEqual([text]);
  });

  it('uses the copy of the version before when the file is damaged', () => {
    open().save({ count: 1 });
    open().save({ count: 2 });
    write('{ "cou');

    expect(open().load()).toEqual({ count: 1 });
  });

  it('keeps the copy when the next save comes after a damaged file', () => {
    write('{ "count": 5 }', 'counter.json.bak');
    write('{ "cou');
    const store = open();
    store.load();

    store.save({ count: 6 });

    expect(JSON.parse(read('counter.json.bak'))).toEqual({ count: 5 });
  });

  it('sets aside a file damaged while the app runs, before writing over it', () => {
    const store = open();
    store.save({ count: 1 });
    write('{ "cou');

    store.save({ count: 2 });

    expect(namesWith('.unreadable-').map(read)).toEqual(['{ "cou']);
  });

  it('leaves both files alone when nothing changed', () => {
    open().save({ count: 1 });
    open().save({ count: 2 });

    open().save({ count: 2 });

    expect(JSON.parse(read('counter.json.bak'))).toEqual({ count: 1 });
  });

  it('copies a file that loses a value, once', () => {
    write('{ "count": "seven" }');

    open().load();
    open().load();

    expect(namesWith('.original-').map((name) => JSON.parse(read(name)))).toEqual([
      { count: 'seven' },
    ]);
  });

  it('makes no copy of a file read whole', () => {
    write('{ "count": 3 }');

    open().load();

    expect(namesWith('.original-')).toEqual([]);
  });

  it('runs the migrations a file has not had, keeping the original', () => {
    const migrations: Migration[] = [
      (stored) => stored,
      ({ total, ...others }) => ({ ...others, count: total }),
    ];
    write('{ "version": 1, "total": 4 }');

    const store = open(migrations);
    expect(store.load()).toEqual({ count: 4 });
    store.save({ count: 4 });

    expect(JSON.parse(read('counter.json'))).toEqual({ version: 2, count: 4 });
    expect(namesWith('.original-').map((name) => JSON.parse(read(name)))).toEqual([
      { version: 1, total: 4 },
    ]);
    expect(open(migrations).load()).toEqual({ count: 4 });
  });
});
