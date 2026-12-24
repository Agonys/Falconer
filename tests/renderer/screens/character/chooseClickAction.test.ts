import { chooseClickAction } from '@renderer/screens/character/chooseClickAction';
import type { SheetItem } from '@shared/views/CharacterSheet';
import { describe, expect, it } from 'vitest';

function item(extra: Partial<SheetItem>): SheetItem {
  return { uid: 1, kindId: 100, name: 'item', count: 1, stats: {}, ...extra } as SheetItem;
}

describe('chooseClickAction', () => {
  const WEAPON = item({ trains: 'sword' });
  const HELMET = item({ slot: 'head' });
  const BACKPACK = { container: 'backpack', index: 0 } as const;
  const SATCHEL = { container: 'satchel', index: 0 } as const;

  it('trains with a training weapon in either bag', () => {
    expect(chooseClickAction(WEAPON, BACKPACK, false)).toBe('use');
    expect(chooseClickAction(WEAPON, SATCHEL, false)).toBe('use');
  });

  it('moves it across instead while the depot is open', () => {
    expect(chooseClickAction(WEAPON, BACKPACK, true)).toBe('transfer');
  });

  it('puts on what has a slot, and does nothing on the rest or on a worn item', () => {
    expect(chooseClickAction(HELMET, BACKPACK, false)).toBe('equip');
    expect(chooseClickAction(item({}), BACKPACK, false)).toBeNull();
    expect(chooseClickAction(HELMET, { container: 'equipment', slot: 'head' }, false)).toBeNull();
  });
});
