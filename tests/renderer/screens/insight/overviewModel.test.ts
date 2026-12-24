import {
  damageShares,
  formatDuration,
  groupByParty,
  longestTally,
  type OverviewCharacter,
  partyExperience,
  partyKills,
  partyMoney,
  perHour,
  sessionLeftMs,
  summarizeKills,
} from '@renderer/screens/insight/overview/overviewModel';
import type {
  InGameCharacter,
  InGameHunt,
  InGamePartyMember,
} from '@shared/views/GameViewCharacter';
import { buildCharacter } from '@tests/renderer/support/buildCharacter';
import { describe, expect, it } from 'vitest';

function member(id: number): InGamePartyMember {
  return {
    id,
    name: `m${id}`,
    level: 1,
    vocation: 'knight',
    healthPercent: 100,
    manaPercent: 100,
    damage: 0,
    healing: 0,
    damagePerSecond: 0,
    healingPerSecond: 0,
    staminaMinutes: null,
    spentGold: null,
    isLeader: false,
  };
}

function hunt(overrides: Partial<InGameHunt> = {}): InGameHunt {
  return {
    startedAt: 0,
    countingSince: 0,
    endedAt: null,
    experienceByPlayer: {},
    damage: 0,
    damageBySource: {},
    healingBySource: {},
    weaponNames: {},
    lootValue: 0,
    waste: 0,
    kills: {},
    ...overrides,
  };
}

function entry(
  slotId: string,
  playerId: number,
  party: { leaderId: number | null; ids: number[] } | null,
): OverviewCharacter {
  const inGame: InGameCharacter = {
    playerId,
    name: slotId,
    level: 1,
    vocation: 'knight',
    healthPercent: 100,
    manaPercent: 100,
    stats: null,
    manaShield: null,
    huntName: null,
    boss: null,
    isInCity: true,
    isInTown: true,
    training: null,
    party: party ? party.ids.map(member) : null,
    partyLeaderId: party?.leaderId ?? null,
    isPartyLeader: false,
    hunt: null,
    huntSessionEndsAt: null,
    isPremium: null,
    ammoItemIds: [],
  };

  return { slotId, character: buildCharacter({ name: slotId }), inGame };
}

describe('groupByParty', () => {
  it('puts ours in the same party together, each once, a character alone in its own', () => {
    const groups = groupByParty([
      entry('slot-1', 1, { leaderId: 1, ids: [1, 2, 9] }),
      entry('slot-2', 4, null),
      entry('slot-3', 2, { leaderId: 1, ids: [1, 2, 9] }),
      entry('slot-4', 3, { leaderId: null, ids: [3, 8] }),
    ]);

    expect(
      groups.map(({ characters, members }) => ({
        slots: characters.map(({ slotId }) => slotId),
        members: members?.length ?? null,
      })),
    ).toEqual([
      { slots: ['slot-1', 'slot-3'], members: 3 },
      { slots: ['slot-2'], members: null },
      { slots: ['slot-4'], members: 2 },
    ]);
  });
});

describe('rates', () => {
  it('is per hour of counting, nothing before a second, and stops with the hunt', () => {
    const counting = hunt({ countingSince: 0 });
    expect(perHour(100, counting, 999)).toBeNull();
    expect(perHour(100, counting, 1_800_000)).toBe(200);
    expect(perHour(100, hunt({ endedAt: 900_000 }), 99_000_000)).toBe(400);
  });

  it("adds up the party's experience from the tally that counted longest", () => {
    const early = entry('slot-1', 1, { leaderId: 1, ids: [1, 2] });
    early.inGame.hunt = hunt({ countingSince: 10, experienceByPlayer: { 1: 5, 2: 7, 3: 100 } });
    const late = entry('slot-2', 2, { leaderId: 1, ids: [1, 2] });
    late.inGame.hunt = hunt({ countingSince: 20 });

    const tally = longestTally([late, early]);
    expect(tally?.countingSince).toBe(10);
    expect(partyExperience([member(1), member(2)], tally as InGameHunt)).toBe(12);
  });
});

describe('partyKills', () => {
  const look = { outfitId: 1217, outfitColors: null };

  it('counts a kill all of ours shared once: the most any of them counted, not the sum', () => {
    const first = entry('slot-1', 1, { leaderId: 1, ids: [1, 2] });
    first.inGame.hunt = hunt({
      kills: {
        cobraScout: { name: 'Cobra Scout', count: 10, look: null },
        phantasm: { name: 'Phantasm', count: 3, look },
      },
    });
    // Counting began later here, but this one saw how a Cobra Scout looks.
    const second = entry('slot-2', 2, { leaderId: 1, ids: [1, 2] });
    second.inGame.hunt = hunt({
      kills: {
        cobraScout: { name: 'Cobra Scout', count: 7, look },
        phantasm: { name: 'Phantasm', count: 102, look },
      },
    });

    expect(partyKills([first, second, entry('slot-3', 3, { leaderId: 1, ids: [1, 3] })])).toEqual([
      { species: 'phantasm', name: 'Phantasm', count: 102, look },
      { species: 'cobraScout', name: 'Cobra Scout', count: 10, look },
    ]);
  });
});

describe('formatDuration', () => {
  it('gives hours and the minutes left over, with units if asked', () => {
    expect(formatDuration(67 * 60_000)).toBe('1:07');
    expect(formatDuration(67 * 60_000, true)).toBe('1h 07 min');
    expect(formatDuration(7 * 60_000, true)).toBe('07 min');
  });
});

describe('sessionLeftMs', () => {
  it('counts down to the end, never below 0, and null when not said', () => {
    expect(sessionLeftMs(10_000, 4_000)).toBe(6_000);
    expect(sessionLeftMs(10_000, 12_000)).toBe(0);
    expect(sessionLeftMs(null, 0)).toBeNull();
  });
});

describe('partyMoney', () => {
  it('sums ours, each rate over its own counting; null with none', () => {
    const first = entry('slot-1', 1, { leaderId: 1, ids: [1, 2] });
    first.inGame.hunt = hunt({ countingSince: 0, lootValue: 1000, waste: 200 });
    const second = entry('slot-2', 2, { leaderId: 1, ids: [1, 2] });
    second.inGame.hunt = hunt({ countingSince: 1_800_000, lootValue: 500, waste: 50 });

    expect(partyMoney([first, second, entry('slot-3', 3, null)], 3_600_000)).toEqual({
      profit: 1500,
      waste: 250,
      balance: 1250,
      profitPerHour: 2000,
      wastePerHour: 300,
      balancePerHour: 1700,
    });
    expect(partyMoney([entry('slot-3', 3, null)], 0)).toBeNull();
    expect(partyMoney([first], 999)?.profitPerHour).toBeNull();
  });
});

describe('damageShares', () => {
  it("gives each member's part, in the party list's order", () => {
    const shares = damageShares([
      { ...member(2), damage: 300 },
      { ...member(1), damage: 100 },
    ]);

    expect(shares.map(({ id, percent }) => [id, percent])).toEqual([
      [2, 75],
      [1, 25],
    ]);
    expect(damageShares([member(1)])[0].percent).toBe(0);
    expect(damageShares([{ ...member(1), level: 8 }])[0].initials).toBe('K');
    expect(damageShares([{ ...member(1), level: 100 }])[0].initials).toBe('EK');
    expect(damageShares([{ ...member(1), vocation: '' }])[0].initials).toBeNull();
  });
});

describe('summarizeKills', () => {
  it('gives the total, each share and rate over the tally', () => {
    const kills = [
      { species: 'a', name: 'A', count: 30, look: null },
      { species: 'b', name: 'B', count: 10, look: null },
    ];
    const summary = summarizeKills(kills, hunt(), 1_800_000);

    expect(summary.total).toBe(40);
    expect(summary.perHour).toBe(80);
    expect(summary.rows.map(({ percent, perHour }) => [percent, perHour])).toEqual([
      [75, 60],
      [25, 20],
    ]);
    expect(summarizeKills(kills, null, 0).perHour).toBeNull();
    expect(summarizeKills([], hunt(), 1_800_000)).toEqual({ total: 0, perHour: 0, rows: [] });
  });
});
