import { addValue, createShape, describeShape } from '@scripts/messageShapes.mts';
import { describe, expect, it } from 'vitest';

function describeAll(...values: unknown[]): string {
  const shape = createShape();
  for (const value of values) addValue(shape, value);

  return describeShape(shape);
}

describe('describeShape', () => {
  it('marks a field missing from some objects as optional', () => {
    expect(describeAll({ level: 1, kite: true }, { level: 2 })).toBe(
      '{ level: number; kite?: boolean }',
    );
  });

  it('lists repeated identifier-like strings', () => {
    const values = ['aggressive', 'defensive', 'aggressive', 'aggressive'];
    expect(describeAll(...values.map((stance) => ({ stance })))).toBe(
      '{ stance: "aggressive" | "defensive" }',
    );
  });

  it('never lists what people wrote or named', () => {
    const values = ['agonys', 'agonys', 'soul', 'soul'];
    expect(describeAll(...values.map((name) => ({ name })))).toBe('{ name: string }');
  });

  it('never lists strings seen once each', () => {
    expect(describeAll({ id: 'abc' }, { id: 'def' }, { id: 'ghi' })).toBe('{ id: string }');
  });

  it('writes objects keyed by numbers as a record', () => {
    expect(describeAll({ prices: { 3033: 200, 3035: 50 } })).toBe('{ prices: Record<id, number> }');
  });

  it('merges array items, with null last', () => {
    expect(describeAll({ slots: [1, null, 2] })).toBe('{ slots: (number | null)[] }');
  });
});
