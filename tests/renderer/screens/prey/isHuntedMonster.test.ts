import { isHuntedMonster } from '@renderer/screens/prey/isHuntedMonster';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const cave = createHuntSummary({ monsters: [createHuntMonster('Cave Rat')] });

describe('isHuntedMonster', () => {
  it('finds a monster of the current hunt, whatever its letter case', () => {
    expect(isHuntedMonster(cave, 'cave rat')).toBe(true);
  });

  it('leaves out a monster of another hunt', () => {
    expect(isHuntedMonster(cave, 'Manticore')).toBe(false);
  });

  it('finds nothing off a hunt', () => {
    expect(isHuntedMonster(null, 'Cave Rat')).toBe(false);
  });
});
