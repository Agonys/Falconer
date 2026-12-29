import { decodeLootCode } from '@shared/lootCode/decodeLootCode';
import { encodeLootCode } from '@shared/lootCode/encodeLootCode';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import { describe, expect, it } from 'vitest';

const ENTRIES: LootCodeEntry[] = [
  { itemId: 3577, autoLoot: false, destination: null },
  { itemId: 100, autoLoot: true, destination: 'sell' },
  { itemId: 40000, autoLoot: true, destination: 'guild' },
  { itemId: 101, autoLoot: false, destination: 'depot' },
];
const HUNT = { id: 'rat-hunt', name: 'Rats' };

describe('loot code', () => {
  it('reads back what it wrote, by item id, with the hunt', () => {
    const text = encodeLootCode(ENTRIES, HUNT);

    expect(text).toMatch(/^### Rats\nHL1:[A-Za-z0-9_-]+$/);
    expect(decodeLootCode(text)).toEqual({
      huntId: 'rat-hunt',
      entries: [...ENTRIES].sort((a, b) => a.itemId - b.itemId),
    });
  });

  it('reads a code a chat broke into lines', () => {
    const code = encodeLootCode(ENTRIES, HUNT).split('\n')[1] ?? '';

    expect(decodeLootCode(`look:\n${code.slice(0, 9)}\n  ${code.slice(9)}`)).toHaveProperty(
      'entries',
    );
  });

  it('reads a code with one changed character as damaged', () => {
    const code = encodeLootCode(ENTRIES, HUNT);
    // Inside the hunt's id: the code still parses, so only its checksum can tell.
    const at = code.indexOf('HL1:') + 'HL1:'.length + 4;
    const other = code[at] === 'A' ? 'B' : 'A';

    expect(decodeLootCode(code.slice(0, at) + other + code.slice(at + 1))).toEqual({
      error: 'damaged',
    });
  });

  it('says why it can’t read one', () => {
    const code = encodeLootCode(ENTRIES, HUNT);

    expect(decodeLootCode('hello')).toEqual({ error: 'not-a-code' });
    expect(decodeLootCode('HL2:abcd')).toEqual({ error: 'newer' });
    expect(decodeLootCode(code.slice(0, -2))).toEqual({ error: 'damaged' });
  });
});
