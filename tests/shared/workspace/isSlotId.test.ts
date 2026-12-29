import { isSlotId } from '@shared/workspace/isSlotId';
import { SLOT_IDS } from '@shared/workspace/tileOrder';
import { describe, expect, it } from 'vitest';

/** The game's limit per person (AGENTS.md, "Rules"): never raise it here. */
const GAME_LIMIT = 4;

describe('isSlotId', () => {
  it('takes the game’s limit of slots and no more', () => {
    expect(SLOT_IDS.filter(isSlotId)).toHaveLength(GAME_LIMIT);
    expect(SLOT_IDS).toHaveLength(GAME_LIMIT);
  });

  it.each(['slot-5', 'slot-0', 'slot-1 ', '', null, 1])('refuses %j', (value) => {
    expect(isSlotId(value)).toBe(false);
  });
});
