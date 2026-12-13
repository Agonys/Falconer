import {
  DEFAULT_LOOT_COLORS,
  decodeLootColors,
  encodeLootColors,
  findLootColorRule,
  formatGold,
  type LootColorRule,
  MAX_LOOT_COLOR_RULES,
  parseGold,
  sanitizeLootColorSettings,
} from '@shared/settings/lootColors';
import { describe, expect, it } from 'vitest';

function buildRule(rule: Partial<LootColorRule>): LootColorRule {
  return { id: 'rule', color: '#ffffff', min: null, max: null, ...rule };
}

describe('findLootColorRule', () => {
  const cheap = buildRule({ id: 'cheap', max: 999 });
  const middle = buildRule({ id: 'middle', min: 1000, max: 9999 });
  const rich = buildRule({ id: 'rich', min: 10_000 });

  it.each([
    { value: 0, expected: 'cheap' },
    { value: 999, expected: 'cheap' },
    { value: 1000, expected: 'middle' },
    { value: 9999, expected: 'middle' },
    { value: 10_000, expected: 'rich' },
    { value: 5_000_000, expected: 'rich' },
  ])('gives $value gold to $expected', ({ value, expected }) => {
    expect(findLootColorRule([cheap, middle, rich], value)?.id).toBe(expected);
  });

  it('gives an item without a value to a rule with no minimum', () => {
    expect(findLootColorRule([middle, cheap], null)?.id).toBe('cheap');
  });

  it('gives an item without a value to nothing when every rule has a minimum', () => {
    expect(findLootColorRule([middle, rich], null)).toBeNull();
  });

  it('takes the first rule when ranges overlap', () => {
    const wide = buildRule({ id: 'wide', min: 0 });

    expect(findLootColorRule([wide, middle], 5000)?.id).toBe('wide');
  });

  it('matches nothing between ranges', () => {
    expect(findLootColorRule([cheap, rich], 5000)).toBeNull();
  });
});

describe('parseGold', () => {
  it.each([
    { text: '1000', gold: 1000 },
    { text: ' 1 000 ', gold: 1000 },
    { text: '1_000', gold: 1000 },
    { text: '1.5k', gold: 1500 },
    { text: '2kk', gold: 2_000_000 },
    { text: '3M', gold: 3_000_000 },
    { text: '', gold: null },
  ])('reads "$text" as $gold', ({ text, gold }) => {
    expect(parseGold(text)).toBe(gold);
  });

  it.each(['abc', '-5', '1kkk', '1.2.3'])('refuses "%s"', (text) => {
    expect(parseGold(text)).toBeNaN();
  });
});

describe('formatGold', () => {
  it('groups thousands, and shows no limit as empty', () => {
    expect(formatGold(1_234_567)).toBe('1 234 567');
    expect(formatGold(null)).toBe('');
  });
});

describe('sanitizeLootColorSettings', () => {
  it('drops wrong rules and keeps the others', () => {
    const kept = buildRule({ id: 'kept', min: 5 });
    const stored = { isOn: false, rules: [kept, { id: 'x', color: 'blue' }, { min: -1 }] };

    expect(sanitizeLootColorSettings(stored)).toEqual({ isOn: false, rules: [kept] });
  });

  it.each([
    { case: 'nothing stored', stored: undefined },
    { case: 'something not an object', stored: 'on' },
  ])('gives the defaults for $case', ({ stored }) => {
    expect(sanitizeLootColorSettings(stored)).toEqual(DEFAULT_LOOT_COLORS);
  });
});

describe('loot colour codes', () => {
  const rules = [
    buildRule({ id: 'cheap', color: '#9ece6a', max: 999 }),
    buildRule({ id: 'middle', color: '#e0af68', min: 1000, max: 9999 }),
    buildRule({ id: 'rich', color: '#f7768e', min: 10_000 }),
  ];
  const withoutIds = (list: LootColorRule[] | null) => list?.map(({ id: _, ...rule }) => rule);

  it('reads back the ranges a code was made from, in order', () => {
    const code = encodeLootColors(rules);

    expect(withoutIds(decodeLootColors(code))).toEqual(withoutIds(rules));
  });

  it('stays short and safe to paste', () => {
    const code = encodeLootColors(rules);

    expect(code).toMatch(/^F1[A-Za-z0-9_-]+$/);
    expect(code.length).toBeLessThan(40);
  });

  it.each([
    { case: '0 gold', rule: buildRule({ min: 0, max: 0 }) },
    { case: 'both ends empty', rule: buildRule({ color: '#000000' }) },
    { case: 'gold past 32 bits', rule: buildRule({ min: 5_000_000_000 }) },
  ])('keeps $case', ({ rule }) => {
    expect(withoutIds(decodeLootColors(encodeLootColors([rule])))).toEqual(withoutIds([rule]));
  });

  it('reads no ranges from the code of none', () => {
    expect(decodeLootColors(encodeLootColors([]))).toEqual([]);
  });

  it('ignores spaces around a pasted code', () => {
    expect(decodeLootColors(`  ${encodeLootColors(rules)}\n`)).toHaveLength(3);
  });

  it.each([
    { case: 'another prefix', code: 'F2ns5q' },
    { case: 'characters base64url has not', code: 'F1ns5q+/' },
    { case: 'a range cut short', code: encodeLootColors(rules).slice(0, -3) },
    {
      case: 'more ranges than allowed',
      code: encodeLootColors(Array.from({ length: MAX_LOOT_COLOR_RULES + 1 }, () => rules[0])),
    },
    { case: 'nothing', code: '' },
  ])('refuses $case', ({ code }) => {
    expect(decodeLootColors(code)).toBeNull();
  });
});
