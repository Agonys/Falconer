import { describeSlot } from '@renderer/screens/map/skills/describeSlot';
import type { ActionBarView, ActionRule } from '@shared/views/ActionBar';
import { describe, expect, it } from 'vitest';

const HEAL: ActionRule = {
  spellId: 'light-healing',
  conditions: [
    { subject: 'player', attribute: 'health', operator: '<=', value: 75, percent: true },
  ],
};
const HASTE: ActionRule = { spellId: 'haste', conditions: [], enabled: false };

const BAR = { slots: [HEAL, HASTE], blocked: [{ slot: 1, by: 0 }] } as unknown as ActionBarView;

describe('describeSlot', () => {
  it('names the action, its conditions and that it is on', () => {
    const described = describeSlot(BAR, 0, HEAL, null, false);

    expect(described.name).toBe('Light Healing');
    expect(described.conditions).toHaveLength(1);
    expect(described.conditions[0]).toContain('<= 75%');
    expect(described).toMatchObject({ isOff: false, blockedBy: null });
  });

  it('says a slot is off and which one goes first', () => {
    expect(describeSlot(BAR, 1, HASTE, null, false)).toEqual({
      name: 'Haste',
      conditions: ['Fires whenever it can'],
      isOff: true,
      blockedBy: 'Light Healing goes first: same cooldown',
    });
  });

  it('ignores the blocked marks while the order is moved', () => {
    expect(describeSlot(BAR, 1, HASTE, null, true).blockedBy).toBeNull();
  });
});
