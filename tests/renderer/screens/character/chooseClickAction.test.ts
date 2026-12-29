import { chooseClickAction } from '@renderer/screens/character/chooseClickAction';
import { createSheetItem } from '@tests/shared/support/createSheetItem';
import { describe, expect, it } from 'vitest';

describe('chooseClickAction', () => {
  const WEAPON = createSheetItem({ trains: 'sword' });
  const HELMET = createSheetItem({ slot: 'head' });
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
    expect(chooseClickAction(createSheetItem(), BACKPACK, false)).toBeNull();
    expect(chooseClickAction(HELMET, { container: 'equipment', slot: 'head' }, false)).toBeNull();
  });
});
