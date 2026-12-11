import { defineHandler } from '@core/messages/defineHandler';
import type { PartyMember } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function readMember(value: unknown): PartyMember | null {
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
  };
}

/** The whole party, every time anything in it changes. No members: not in a party. */
export const partyUpdate = defineHandler('party-update', (message, state) => {
  if (!Array.isArray(message.members)) return;

  const members = message.members.map(readMember).filter((member) => member !== null);
  const leaderId = isFiniteNumber(message.leaderId) ? message.leaderId : null;
  state.party = members.length > 0 ? { leaderId, members } : null;
});
