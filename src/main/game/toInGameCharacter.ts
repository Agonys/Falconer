import type { SessionState } from '@core/session/SessionState';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';

const CITY_SCENARIO = 'main-city';

function toPercent(value: number, max: number): number {
  return max > 0 ? Math.round((Math.min(value, max) / max) * 100) : 0;
}

/**
 * What the window shows of a session: only what's on screen, in whole percents, so a message
 * that changes nothing visible (a party's damage counters) sends nothing.
 */
export function toInGameCharacter(state: SessionState): InGameCharacter | null {
  const { player, vitals, party, scenarioId, huntNames, playerId } = state;
  if (!player.name) return null;

  return {
    name: player.name,
    level: player.level,
    vocation: player.vocation,
    healthPercent: vitals ? toPercent(vitals.health, vitals.maxHealth) : null,
    manaPercent: vitals ? toPercent(vitals.mana, vitals.maxMana) : null,
    huntName: (scenarioId && huntNames[scenarioId]) || null,
    isInCity: scenarioId === CITY_SCENARIO,
    party:
      party?.members.map((member) => ({ ...member, isLeader: member.id === party.leaderId })) ??
      null,
    isPartyLeader: party !== null && party.leaderId === playerId,
  };
}
