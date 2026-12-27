import { CyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import { describe, expect, it, vi } from 'vitest';

describe('CyclopediaCatalog prices', () => {
  it('tells each new price list once, keeping one a message left out', () => {
    const catalog = new CyclopediaCatalog();
    const listener = vi.fn();
    catalog.onValuesChange(listener);
    const npc = { 100: 4 };
    const auction = { 100: 5 };

    catalog.keepValues({ npc, auction });
    catalog.keepValues({ npc, auction });
    catalog.keepValues({ npc: {}, auction: {} });

    expect(listener.mock.calls).toEqual([[{ npc, auction }]]);
  });
});
