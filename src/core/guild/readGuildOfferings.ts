import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import type {
  GuildAltar,
  GuildAltarItem,
  GuildBankItem,
  GuildOfferings,
  GuildOwnItem,
} from './Guild';
import { readList } from './readList';

function readAltarItem(value: unknown): GuildAltarItem | null {
  if (!isRecord(value)) return null;

  const { itemId, name, goal, progress, bank, owned, rerollPrice } = value;
  if (!isFiniteNumber(itemId) || !isString(name)) return null;
  if (!isFiniteNumber(goal) || !isFiniteNumber(progress) || !isFiniteNumber(bank)) return null;
  if (!isFiniteNumber(owned) || !isFiniteNumber(rerollPrice)) return null;

  return { itemId, name, goal, progress, bank, owned, rerollPrice };
}

/** The perk burning on each altar, by slot. */
type ActivePerks = Map<number, { perkId: string; until: number }>;

/** Only `offerings` says until when a perk burns, not `altar`. */
function readActivePerks(altars: unknown): ActivePerks | null {
  if (!Array.isArray(altars)) return null;

  const activePerks: ActivePerks = new Map();
  for (const altar of altars) {
    if (!isRecord(altar) || !isFiniteNumber(altar.slot)) return null;

    const { slot, active } = altar;
    if (active === null || active === undefined) continue;
    if (!isRecord(active) || !isString(active.perkId) || !isFiniteNumber(active.untilMs))
      return null;

    activePerks.set(slot, { perkId: active.perkId, until: active.untilMs });
  }

  return activePerks;
}

function readAltar(value: unknown, activePerks: ActivePerks): GuildAltar | null {
  if (!isRecord(value)) return null;

  const { slot, offeredPerkId, offeredValue, rerollPrice, activeValue } = value;
  if (!isFiniteNumber(slot) || !isString(offeredPerkId)) return null;
  if (!isFiniteNumber(offeredValue) || !isFiniteNumber(rerollPrice)) return null;
  if (activeValue !== null && !isFiniteNumber(activeValue)) return null;

  const items = readList(value.items, readAltarItem);
  if (!items) return null;

  const active = activePerks.get(slot);

  return {
    slot,
    perkId: offeredPerkId,
    perkValue: offeredValue,
    rerollPrice,
    items,
    active: active ? { ...active, value: activeValue } : null,
  };
}

function readBankItem(value: unknown): GuildBankItem | null {
  if (!isRecord(value)) return null;

  const { itemId, name, amount, askedBy } = value;
  if (!isFiniteNumber(itemId) || !isString(name) || !isFiniteNumber(amount)) return null;
  if (!Array.isArray(askedBy) || !askedBy.every(isFiniteNumber)) return null;

  return { itemId, name, amount, askedBy };
}

function readOwnItem(value: unknown): GuildOwnItem | null {
  if (!isRecord(value)) return null;

  const { itemId, name, owned } = value;
  if (!isFiniteNumber(itemId) || !isString(name) || !isFiniteNumber(owned)) return null;

  return { itemId, name, count: owned };
}

/** The altars and the bank's products; null while there are none, undefined when unreadable. */
export function readGuildOfferings(
  guild: Record<string, unknown>,
): GuildOfferings | null | undefined {
  const { offerings, altar } = guild;
  if (altar === undefined) return null;
  if (!isRecord(offerings) || !isRecord(altar)) return undefined;

  const { unlocked, unlockPrice, activationPrice } = altar;
  if (!isFiniteNumber(offerings.endsAtMs) || !isFiniteNumber(unlocked)) return undefined;
  if (unlockPrice !== null && !isFiniteNumber(unlockPrice)) return undefined;
  if (!isFiniteNumber(activationPrice)) return undefined;

  const activePerks = readActivePerks(offerings.altars);
  if (!activePerks) return undefined;

  const altars = readList(altar.altars, (entry) => readAltar(entry, activePerks));
  const bankItems = readList(altar.holdings, readBankItem);
  const ownItems = readList(altar.stock, readOwnItem);
  if (!altars || !bankItems || !ownItems) return undefined;

  return {
    endsAt: offerings.endsAtMs,
    altars,
    unlockedCount: unlocked,
    unlockPrice,
    activationPrice,
    bankItems,
    ownItems,
  };
}
