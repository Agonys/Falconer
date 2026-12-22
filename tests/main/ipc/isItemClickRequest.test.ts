import { isItemClickRequest } from '@main/ipc/handlers/isItemClickRequest';
import { describe, expect, it } from 'vitest';

const target = { place: { container: 'backpack', index: 0 }, uid: 1 };
const isValid = (action: unknown, clicked: unknown = target) =>
  isItemClickRequest({ slotId: 'slot-1', target: clicked, action });

describe('isItemClickRequest', () => {
  it('takes what the menu sends', () => {
    expect(isValid({ type: 'equip' })).toBe(true);
    expect(
      isValid({ type: 'equip' }, { place: { container: 'equipment', slot: 'ring' }, uid: 1 }),
    ).toBe(true);
    expect(isValid({ type: 'lock-sell', isLocked: false })).toBe(true);
    expect(isValid({ type: 'loot-destination', destination: 'satchel' })).toBe(true);
    expect(isValid({ type: 'analyzer-value', mode: 'npc' })).toBe(true);
    expect(isValid({ type: 'analyzer-value', mode: 'custom', value: 5 })).toBe(true);
    expect(isValid({ type: 'destroy', isWholeKind: false, count: 1 })).toBe(true);
  });

  it('takes a drop with both places and how many', () => {
    const move = { type: 'move', to: target.place, toUid: null, count: 1, stackCount: 2 };

    expect(isValid(move)).toBe(true);
    expect(isValid({ ...move, to: { container: 'equipment', slot: 'ring' }, toUid: 4 })).toBe(true);
    expect(isValid({ ...move, to: { container: 'market', index: 0 } })).toBe(false);
    expect(isValid({ ...move, toUid: undefined })).toBe(false);
    expect(isValid({ ...move, count: 1.5 })).toBe(false);
    expect(isValid({ ...move, stackCount: undefined })).toBe(false);
  });

  it('refuses anything else', () => {
    expect(isValid({ type: 'open' })).toBe(false);
    expect(isValid({ type: 'analyzer-value', mode: 'custom' })).toBe(false);
    expect(isValid({ type: 'analyzer-value', mode: 'custom', value: 1_000_000_000 })).toBe(false);
    expect(isValid({ type: 'destroy', isWholeKind: false })).toBe(false);
    expect(isValid({ type: 'equip' }, { place: { container: 'market', index: 0 }, uid: 1 })).toBe(
      false,
    );
    expect(isValid({ type: 'equip' }, { place: target.place })).toBe(false);
  });
});
