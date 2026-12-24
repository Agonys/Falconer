import { describeRoomStart } from '@renderer/screens/adventures/describeRoomStart';
import type { DailyBossRoomMember, DailyBossRoomView } from '@shared/views/DailyBosses';
import { describe, expect, it } from 'vitest';

function createMember(
  characterId: number,
  changes: Partial<DailyBossRoomMember> = {},
): DailyBossRoomMember {
  return {
    characterId,
    name: `Player ${characterId}`,
    level: 200,
    vocation: 'knight',
    isReady: true,
    stars: 0,
    lock: null,
    isCursed: false,
    ...changes,
  };
}

function createRoom(members: DailyBossRoomMember[], youId = 1): DailyBossRoomView {
  return {
    bossId: 'paleWorm',
    bossName: 'The Pale Worm',
    look: null,
    youId,
    hostId: 1,
    isPublic: true,
    hasPassword: false,
    isDeparting: false,
    seats: 10,
    members,
    chat: [],
    bosstiary: null,
  };
}

describe('describeRoomStart', () => {
  it('waits for the first member still preparing', () => {
    const room = createRoom([createMember(1), createMember(2, { isReady: false })]);

    expect(describeRoomStart(room)).toMatchObject({
      label: 'Waiting (1/2)',
      isDisabled: true,
      hint: 'Waiting for Player 2.',
    });
  });

  it('starts alone, and warns of what the Start would refuse or curse', () => {
    const room = createRoom([createMember(1, { lock: 'key', isCursed: true })]);
    const start = describeRoomStart(room);

    expect(start).toMatchObject({ label: 'Start (1)', isDisabled: false });
    expect(start.warnings).toEqual([
      'The Start will be refused: Player 1 does not hold the key to his room.',
      expect.stringContaining('soulforged lantern'),
    ]);
  });

  it('gives a member Ready, then Not ready', () => {
    const preparing = createRoom([createMember(1), createMember(2, { isReady: false })], 2);
    const ready = createRoom([createMember(1), createMember(2)], 2);

    expect(describeRoomStart(preparing).label).toBe('Ready');
    expect(describeRoomStart(ready).label).toBe('Not ready');
  });
});
