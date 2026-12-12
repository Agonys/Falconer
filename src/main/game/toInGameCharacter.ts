import type { SessionState, Vitals } from '@core/session/SessionState';
import type { InGameCharacter, ManaShield } from '@shared/views/GameViewCharacter';

const CITY_SCENARIO = 'main-city';

function toPercent(value: number, max: number): number {
  return max > 0 ? Math.round((Math.min(value, max) / max) * 100) : 0;
}

/**
 * As the game draws it: over the mana bar, as wide as the shield or the mana left, whichever is
 * less; gone once it has absorbed all or its time is up. `endsAt` to the second, so a new
 * message with the same shield sends nothing.
 */
function toManaShield(vitals: Vitals | null, now: number): ManaShield | null {
  if (!vitals || vitals.manaShieldMax <= 0 || vitals.manaShieldMs <= 0) return null;

  return {
    percent: toPercent(Math.min(vitals.manaShield, vitals.mana), vitals.maxMana),
    endsAt: Math.round((now + vitals.manaShieldMs) / 1000) * 1000,
  };
}

/**
 * What the window shows of a session: only what's on screen, in whole percents, so a message
 * that changes nothing visible (a party's damage counters) sends nothing.
 */
export function toInGameCharacter(state: SessionState, now = Date.now()): InGameCharacter | null {
  const { player, vitals, party, scenarioId, huntNames, playerId } = state;
  if (!player.name) return null;

  return {
    name: player.name,
    level: player.level,
    vocation: player.vocation,
    healthPercent: vitals ? toPercent(vitals.health, vitals.maxHealth) : null,
    manaPercent: vitals ? toPercent(vitals.mana, vitals.maxMana) : null,
    manaShield: toManaShield(vitals, now),
    huntName: (scenarioId && huntNames[scenarioId]) || null,
    isInCity: scenarioId === CITY_SCENARIO,
    party:
      party?.members.map((member) => ({ ...member, isLeader: member.id === party.leaderId })) ??
      null,
    isPartyLeader: party !== null && party.leaderId === playerId,
  };
}
