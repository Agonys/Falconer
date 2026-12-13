import { pickItemValue } from '@features/lootColors/page/pickItemValue';
import { describe, expect, it } from 'vitest';

describe('pickItemValue', () => {
  it.each([
    { case: 'no choice: the NPC price', mode: undefined, npc: 100, auction: 900, value: 100 },
    { case: 'NPC: the NPC price', mode: 'npc', npc: 100, auction: 900, value: 100 },
    {
      case: 'NPC without one: the auction price',
      mode: 'npc',
      npc: null,
      auction: 900,
      value: 900,
    },
    { case: 'NPC at 0: the auction price', mode: 'npc', npc: 0, auction: 900, value: 900 },
    { case: 'auction: the auction price', mode: 'auction', npc: 100, auction: 900, value: 900 },
    {
      case: 'auction without one: the NPC price',
      mode: 'auction',
      npc: 100,
      auction: null,
      value: 100,
    },
    { case: 'neither price: none', mode: 'npc', npc: null, auction: null, value: null },
  ] as const)('$case', ({ mode, npc, auction, value }) => {
    const analyzerValue = mode ? { mode } : undefined;

    expect(pickItemValue({ analyzerValue, npc, auction })).toBe(value);
  });

  it('takes its own value over both prices', () => {
    const analyzerValue = { mode: 'custom', value: 5000 } as const;

    expect(pickItemValue({ analyzerValue, npc: 100, auction: 900 })).toBe(5000);
  });
});
