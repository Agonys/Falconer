import { toItemStats } from '@core/messages/toItemStats';
import { describeGauges } from '@renderer/components/itemTooltip/describeGauges';
import { describe, expect, it } from 'vitest';

const RING = { itemId: 1, kindId: 1, stats: toItemStats({ itemId: 1, name: 'ring' }) };
const duration = { remainingMs: 120_000, totalMs: 600_000, saidAtMs: 1_000 };

describe('describeGauges', () => {
  it('counts a running duration down from when it was said', () => {
    const item = { ...RING, duration, isRunningDown: true as const };

    expect(describeGauges(item, 61_000)).toEqual([
      { label: 'Duration', text: '1 minute left', part: 0.1, isLow: true },
    ]);
  });

  it('leaves one that is not running as it was said', () => {
    expect(describeGauges({ ...RING, duration }, 61_000)[0]?.text).toBe('2 minutes left');
  });

  it('gives charges a bar only where the full amount is known', () => {
    const stats = toItemStats({ itemId: 1, name: 'amulet', charges: 150 });
    const item = { ...RING, stats };

    expect(describeGauges({ ...item, chargesTotal: 200 }, 0)[0]).toMatchObject({
      text: '150 / 200',
      part: 0.75,
      isLow: false,
    });
    expect(describeGauges(item, 0)[0]).toMatchObject({ text: '150', part: null });
  });
});
