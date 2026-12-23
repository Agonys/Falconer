import type { GuildAltar, GuildAltarItem, GuildDetails } from './Guild';
import { readGuildPermissions } from './guildPermissions';

/** What an altar item still takes from the bank. */
export function countMissing({ goal, progress }: GuildAltarItem): number {
  return Math.max(0, goal - progress);
}

export function isCovered(item: GuildAltarItem): boolean {
  return item.bank >= countMissing(item);
}

/** Everything was offered: its perk lights by itself. */
export function isFull(altar: GuildAltar): boolean {
  return altar.items.length > 0 && altar.items.every((item) => countMissing(item) === 0);
}

/** Its perk doesn't burn yet, and the character may spend the bank on it. */
function isOpenToSpend(guild: GuildDetails, altar: GuildAltar): boolean {
  return (
    readGuildPermissions(guild).spendBank &&
    altar.slot < (guild.offerings?.unlockedCount ?? 0) &&
    !altar.active
  );
}

export function canRerollPerk(guild: GuildDetails, altar: GuildAltar): boolean {
  return isOpenToSpend(guild, altar) && !isFull(altar) && guild.bankGold >= altar.rerollPrice;
}

/** Not once something was offered for it. */
export function canRerollItem(
  guild: GuildDetails,
  altar: GuildAltar,
  item: GuildAltarItem,
): boolean {
  return isOpenToSpend(guild, altar) && item.progress === 0 && guild.bankGold >= item.rerollPrice;
}

export function canActivate(guild: GuildDetails, altar: GuildAltar): boolean {
  return (
    isOpenToSpend(guild, altar) &&
    altar.items.length > 0 &&
    !isFull(altar) &&
    altar.items.every(isCovered) &&
    guild.bankGold >= (guild.offerings?.activationPrice ?? Number.POSITIVE_INFINITY)
  );
}

export function canUnlockAltar(guild: GuildDetails): boolean {
  const unlockPrice = guild.offerings?.unlockPrice ?? null;

  return (
    readGuildPermissions(guild).spendBank && unlockPrice !== null && guild.bankGold >= unlockPrice
  );
}
