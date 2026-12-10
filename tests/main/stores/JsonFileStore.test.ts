import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JsonFileStore } from '@main/stores/JsonFileStore';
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
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const store = new JsonFileStore(join(dataFolder, 'counter.json'), sanitizeCounter);

      expect(store.load()).toEqual(DEFAULT_COUNTER);
      expect(warn).not.toHaveBeenCalled();
    });

    it('gives the defaults and warns when the file is not valid JSON', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const file = join(dataFolder, 'counter.json');
      writeFileSync(file, '{ "count": 3');
      const store = new JsonFileStore(file, sanitizeCounter);

      expect(store.load()).toEqual(DEFAULT_COUNTER);
      expect(warn).toHaveBeenCalledOnce();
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
      expect(readdirSync(dataFolder)).toEqual(['counter.json']);
    });
  });
});
