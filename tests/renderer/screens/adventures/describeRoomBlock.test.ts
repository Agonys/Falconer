import { describeRoomBlock } from '@renderer/screens/adventures/describeRoomBlock';
import { describeRoomRefusal } from '@renderer/screens/adventures/describeRoomRefusal';
import type { DailyBoss, DailyBossEntry } from '@shared/views/DailyBosses';
import { describe, expect, it } from 'vitest';
import { createDailyBoss } from './createDailyBoss';

const NOW = 1_000_000;
const ENTRY: DailyBossEntry = {
  isInTown: true,
  staminaMs: null,
  room: null,
  invite: null,
  startCall: null,
  refusal: null,
};

function block(boss: Partial<DailyBoss>, entry: Partial<DailyBossEntry> = {}): string | null {
  return describeRoomBlock(createDailyBoss(boss), { ...ENTRY, ...entry }, NOW);
}

describe('why no room of a boss can be opened or joined', () => {
  it('is nothing for an open boss in town', () => {
    expect(block({})).toBeNull();
    expect(block({ locked: 'cooldown', availableAt: NOW - 1 })).toBeNull();
  });

  it('says the character is out, the door is shut or the stamina is short', () => {
    expect(block({}, { isInTown: false })).toContain('already out');
    expect(block({ locked: 'cooldown', availableAt: NOW + 1 })).toContain('already faced');
    expect(block({}, { staminaMs: 240_000 })).toContain('you have 4 min');
  });

  it('lists the species still short of kills', () => {
    const species = [
      { name: 'Scout', kills: 10, look: null },
      { name: 'Guard', kills: 2, look: null },
    ];

    expect(block({ locked: 'kills', killsRequired: 10, species })).toBe(
      'Kill 10 of each first. Still missing: Guard 2/10.',
    );
  });
});

describe('a refusal of a room', () => {
  it('has the game’s words, naming the player when it names one', () => {
    expect(describeRoomRefusal({ reason: 'kicked', name: null })).toBe(
      'The host removed you from that room.',
    );
    expect(describeRoomRefusal({ reason: 'cooldown', name: 'Ana' })).toBe(
      'Ana has already faced him today.',
    );
    expect(describeRoomRefusal({ reason: 'unheard-of', name: null })).toBe(
      'The lobby refused that.',
    );
  });
});
