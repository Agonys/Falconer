import { isGuildActionRequest } from '@main/ipc/handlers/isGuildActionRequest';
import { describe, expect, it } from 'vitest';

function isAllowed(action: unknown): boolean {
  return isGuildActionRequest({ slotId: 'slot-1', action });
}

const RECRUITMENT = {
  isOpen: true,
  minLevel: 1,
  vocations: ['druid'],
  note: '',
  isAutoAccepting: false,
};

describe('a guild action asked by the window', () => {
  it('carries what its type needs', () => {
    expect(isAllowed({ type: 'leave' })).toBe(true);
    expect(isAllowed({ type: 'kick', name: 'Aster' })).toBe(true);
    expect(isAllowed({ type: 'deposit-item', itemId: 1, amount: 2 })).toBe(true);
    expect(isAllowed({ type: 'set-recruitment', recruitment: RECRUITMENT })).toBe(true);
  });

  it('is refused otherwise', () => {
    expect(isAllowed({ type: 'kick' })).toBe(false);
    expect(isAllowed({ type: 'kick', name: ' ' })).toBe(false);
    expect(isAllowed({ type: 'deposit-gold', amount: 1.5 })).toBe(false);
    expect(isAllowed({ type: 'deposit-gold', amount: -1 })).toBe(false);
    expect(isAllowed({ type: 'toString' })).toBe(false);
    expect(
      isAllowed({ type: 'set-recruitment', recruitment: { ...RECRUITMENT, minLevel: 0 } }),
    ).toBe(false);
    expect(isGuildActionRequest({ action: { type: 'leave' } })).toBe(false);
  });
});
