import { toCarriedItem } from '@core/messages/toCarriedItem';
import { compareWithWorn } from '@renderer/components/itemTooltip/compareWithWorn';
import { describeRequirement } from '@renderer/components/itemTooltip/describeRequirement';
import { describeTierEffects } from '@renderer/components/itemTooltip/describeTierEffects';
import type { Wearer } from '@renderer/components/itemTooltip/wearerContext';
import { describe, expect, it } from 'vitest';

function carry(fields: Record<string, unknown>) {
  const item = toCarriedItem({ itemId: 1, name: 'thing', ...fields }, false);
  if (!item) throw new Error('not an item');

  return item;
}

const LEGS = carry({ uid: 1, slot: 'legs', armor: 8 });
const wearer: Wearer = {
  level: 100,
  vocation: 'Royal Paladin',
  skills: [],
  equipment: { legs: LEGS },
};

describe('compareWithWorn', () => {
  it('marks what beats or falls short of the worn item of its slot', () => {
    expect(compareWithWorn(carry({ uid: 2, slot: 'legs', armor: 9 }), wearer)).toBe('better');
    expect(compareWithWorn(carry({ uid: 3, slot: 'legs', armor: 7 }), wearer)).toBe('worse');
  });

  it('marks neither the worn item itself nor a wand, and an empty slot as better', () => {
    expect(compareWithWorn(LEGS, wearer)).toBeNull();
    expect(compareWithWorn(carry({ slot: 'weapon', attack: 5 }), wearer)).toBeNull();
    expect(compareWithWorn(carry({ slot: 'boots', armor: 1 }), wearer)).toBe('better');
    expect(compareWithWorn(carry({ slot: 'boots' }), null)).toBeNull();
  });
});

describe('describeRequirement', () => {
  it('marks only the part the character lacks', () => {
    const requirement = { level: 200, vocations: ['paladin'] };

    expect(describeRequirement(requirement, wearer)).toEqual([
      { text: 'Level 200', isUnmet: true },
      { text: 'Paladin', isUnmet: false },
    ]);
    expect(describeRequirement(requirement, null)[0]?.isUnmet).toBe(false);
  });
});

describe('describeTierEffects', () => {
  it('works out a tier’s chance as the game does', () => {
    expect(describeTierEffects('weapon', 10)[0]).toEqual({ label: 'Onslaught', value: '9.05%' });
    expect(describeTierEffects('legs', 1).map(({ value }) => value)).toEqual([
      '0.13%',
      '+2%',
      '+1%',
    ]);
    expect(describeTierEffects('ring', 3)).toEqual([]);
  });
});
