import { sortForDom } from '@renderer/shell/panes/sortForDom';
import type { Slot } from '@renderer/types/slot';
import { describe, expect, it } from 'vitest';

const slots = (...ids: string[]) => ids.map((id) => ({ id }) as Slot);

describe('sortForDom', () => {
  it('gives the same order however the tiles are arranged, leaving them as they were', () => {
    const tiles = slots('slot-4', 'slot-2', 'slot-1');

    expect(sortForDom(tiles)).toEqual(slots('slot-1', 'slot-2', 'slot-4'));
    expect(tiles).toEqual(slots('slot-4', 'slot-2', 'slot-1'));
  });
});
