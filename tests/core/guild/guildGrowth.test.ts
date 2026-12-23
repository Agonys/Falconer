import { countContribution, findHeir, readGuildTier, readNextSlot } from '@core/guild/guildGrowth';
import { describe, expect, it } from 'vitest';
import { createGuild } from './guildInfo';

describe('a guild’s growth', () => {
  it('prices the next slot as the game’s window shows it', () => {
    expect(readNextSlot({ memberCap: 9, slotGold: 1_500_000 })).toEqual({
      slot: 10,
      points: 130,
      gold: 1_250_000,
    });
  });

  it('joins the two price curves, and ends at 40 slots', () => {
    const priceOf = (slot: number) => {
      const upTo = (cap: number) => readNextSlot({ memberCap: cap, slotGold: 0 })?.gold ?? 0;

      return upTo(slot - 1) - upTo(slot - 2);
    };
    expect(priceOf(17)).toBe(7_200_000);
    expect(priceOf(20)).toBe(76_000_000);
    expect(priceOf(18)).toBeGreaterThan(priceOf(17));
    expect(priceOf(19)).toBeLessThan(priceOf(20));
    expect(readNextSlot({ memberCap: 40, slotGold: 0 })).toBeNull();
  });

  it('reads the tier from the member slots', () => {
    expect([5, 9, 10, 20, 39, 40].map(readGuildTier)).toEqual([1, 1, 2, 3, 4, 5]);
  });

  it('counts a member’s contribution and finds who would lead next', () => {
    const guild = createGuild();

    expect(guild.members.map((member) => countContribution(member))).toEqual([59, 59, 59]);
    expect(findHeir(guild)?.name).toBe('Briar');
  });
});
