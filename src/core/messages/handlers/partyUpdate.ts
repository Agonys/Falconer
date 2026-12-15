import { defineHandler } from '@core/messages/defineHandler';
import type { PartyMember } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function numberOr<T>(value: unknown, otherwise: T): number | T {
  return isFiniteNumber(value) ? value : otherwise;
}

/** `sharedCosts.spent`: `[{ id, gold }]` while the party shares its supply costs. */
function readSpentGold(sharedCosts: unknown): Map<number, number> | null {
  if (!isRecord(sharedCosts) || sharedCosts.active !== true || !Array.isArray(sharedCosts.spent))
    return null;

  const spent = new Map<number, number>();
  for (const entry of sharedCosts.spent)
    if (isRecord(entry) && isFiniteNumber(entry.id) && isFiniteNumber(entry.gold))
      spent.set(entry.id, entry.gold);

  return spent;
}

function readMember(value: unknown, spentGold: Map<number, number> | null): PartyMember | null {
  if (!isRecord(value)) return null;

  const { id, name, level, vocation, healthPercent, manaPercent } = value;
  const isMember =
    isFiniteNumber(id) &&
    isString(name) &&
    isFiniteNumber(level) &&
    isFiniteNumber(healthPercent) &&
    isFiniteNumber(manaPercent);
  if (!isMember) return null;

  return {
    id,
    name,
    level,
    vocation: isString(vocation) ? vocation : '',
    healthPercent,
    manaPercent,
    damage: numberOr(value.damageTotal, 0),
    healing: numberOr(value.healTotal, 0),
    damagePerSecond: numberOr(value.dps, 0),
    healingPerSecond: numberOr(value.hps, 0),
    staminaMinutes: numberOr(value.staminaMinutes, null),
    spentGold: spentGold?.get(id) ?? null,
  };
}

/** The whole party, every time anything in it changes. No members: not in a party. */
export const partyUpdate = defineHandler('party-update', (message, state) => {
  if (!Array.isArray(message.members)) return;

  const spentGold = readSpentGold(message.sharedCosts);
  const members = message.members
    .map((member) => readMember(member, spentGold))
    .filter((member) => member !== null);
  const leaderId = isFiniteNumber(message.leaderId) ? message.leaderId : null;
  state.party = members.length > 0 ? { leaderId, members } : null;
});
