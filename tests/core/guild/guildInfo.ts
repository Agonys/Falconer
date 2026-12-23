import type { GuildDetails } from '@core/guild/Guild';
import { readGuildDetails } from '@core/guild/readGuildDetails';

const ALTAR_ITEM = {
  itemId: 100,
  name: 'red leaf',
  band: 'common',
  goal: 500,
  progress: 0,
  bank: 500,
  owned: 20,
  rerollPrice: 0,
};

const ALTAR = {
  slot: 0,
  items: [ALTAR_ITEM, { ...ALTAR_ITEM, itemId: 101, name: 'blue leaf', bank: 600, owned: 0 }],
  offeredPerkId: 'siphon',
  offeredValue: 1,
  rerollPrice: 200,
  activeValue: null,
};

function createMember(name: string, rankLevel: number) {
  return {
    name,
    rankLevel,
    online: true,
    level: 100,
    vocation: 'knight',
    joinedAtMs: 1000,
    expeditionContribution: 50,
    donatedGold: 2500,
    bankContribution: 7,
  };
}

/** A `guild-info`'s guild, shaped as the game sends it; the names are made up. */
export function createGuildInfo(changes: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'guild-1',
    name: 'Test Guild',
    motd: '',
    emblemId: 0,
    memberCap: 9,
    points: 150,
    slotGold: 1_500_000,
    rankTitles: ['Recruit', 'Officer', 'Boss'],
    yourRankLevel: 2,
    members: [createMember('Aster', 2), createMember('Briar', 1), createMember('Cedar', 0)],
    expeditions: { periodKey: '2026-01-01', endsAtMs: 5000, entries: [] },
    recruitment: { open: false, minLevel: 1, vocations: [], note: '', autoAccept: false },
    offerings: {
      dayKey: '2026-01-01',
      endsAtMs: 5000,
      altars: [
        { slot: 0, active: null },
        { slot: 1, active: null },
      ],
      unlocked: 1,
    },
    bank: { gold: 5_000_000, items: [] },
    altar: {
      stock: [{ itemId: 100, name: 'red leaf', band: 'common', owned: 20 }],
      holdings: [
        { itemId: 100, name: 'red leaf', band: 'common', amount: 500, owned: 20, askedBy: [0] },
      ],
      activationPrice: 3_600_000,
      unlocked: 1,
      unlockPrice: 100_000_000,
      altars: [ALTAR, { ...ALTAR, slot: 1 }],
    },
    ...changes,
  };
}

export function createGuild(changes: Record<string, unknown> = {}): GuildDetails {
  const guild = readGuildDetails(createGuildInfo(changes));
  if (!guild) throw new Error('the guild was not read');

  return guild;
}
