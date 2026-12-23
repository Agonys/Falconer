import type { GuildDetails, GuildMember } from './Guild';
import { LEADER_RANK } from './guildPermissions';

/** The tier a guild has from this many member slots on. */
const TIERS = [
  { fromCap: 40, tier: 5 },
  { fromCap: 30, tier: 4 },
  { fromCap: 20, tier: 3 },
  { fromCap: 10, tier: 2 },
];

/** A guild starts with 5 member slots and grows to 40. */
const FIRST_PAID_SLOT = 6;
const LAST_SLOT = 40;
const FIRST_SLOT_POINTS = 20;
const POINTS_STEP = 3;

/** The price of a slot is a square up to slot 17, joins slot 20's in between, then is a cube. */
const SQUARE_UNIT_GOLD = 50_000;
const LAST_SQUARE_SLOT = 17;
const FIRST_CUBE_SLOT = 20;
const FIRST_CUBE_GOLD = 76_000_000;
const PRICE_ROUNDING_GOLD = 10_000;

/** Gold that counts as one point of a member's contribution. */
const GOLD_PER_POINT = 1000;

export function readGuildTier(memberCap: number): number {
  return TIERS.find(({ fromCap }) => memberCap >= fromCap)?.tier ?? 1;
}

function squareGold(slot: number): number {
  return SQUARE_UNIT_GOLD * (slot - 5) ** 2;
}

function slotGold(slot: number): number {
  if (slot <= LAST_SQUARE_SLOT) return squareGold(slot);

  const base = squareGold(LAST_SQUARE_SLOT);
  const gold =
    slot < FIRST_CUBE_SLOT
      ? base *
        (FIRST_CUBE_GOLD / base) **
          ((slot - LAST_SQUARE_SLOT) / (FIRST_CUBE_SLOT - LAST_SQUARE_SLOT))
      : FIRST_CUBE_GOLD * ((slot - 5) / (FIRST_CUBE_SLOT - 5)) ** 3;

  return Math.round(gold / PRICE_ROUNDING_GOLD) * PRICE_ROUNDING_GOLD;
}

/**
 * What the next member slot takes, as the game's own window counts it: no message says it. Points
 * and gold add up over the slots, and `slotGold` is what was paid so far. null: none left.
 */
export function readNextSlot(
  guild: Pick<GuildDetails, 'memberCap' | 'slotGold'>,
): { slot: number; points: number; gold: number } | null {
  const slot = guild.memberCap + 1;
  if (slot < FIRST_PAID_SLOT || slot > LAST_SLOT) return null;

  let points = 0;
  let gold = 0;
  for (let paidSlot = FIRST_PAID_SLOT; paidSlot <= slot; paidSlot++) {
    points += FIRST_SLOT_POINTS + POINTS_STEP * (paidSlot - FIRST_PAID_SLOT);
    gold += slotGold(paidSlot);
  }

  return { slot, points, gold: Math.max(0, gold - guild.slotGold) };
}

/** What a member gave the guild: expedition kills, deposited gold and deposited products. */
export function countContribution(member: GuildMember, withBank = true): number {
  return (
    Math.trunc(member.expeditionPoints) +
    Math.floor(member.donatedGold / GOLD_PER_POINT) +
    (withBank ? Math.trunc(member.bankPoints) : 0)
  );
}

/** Who leads once the leader leaves; null: nobody is left, the guild can only be disbanded. */
export function findHeir(guild: GuildDetails): GuildMember | null {
  const others = guild.members.filter(({ rankLevel }) => rankLevel !== LEADER_RANK);
  const [heir] = others.toSorted(
    (one, other) =>
      other.rankLevel - one.rankLevel ||
      countContribution(other, false) - countContribution(one, false) ||
      one.joinedAt - other.joinedAt,
  );

  return heir ?? null;
}
