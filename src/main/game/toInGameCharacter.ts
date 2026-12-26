import { valueOfItems } from '@core/session/itemValue';
import type { HuntTally, SessionState, Vitals } from '@core/session/SessionState';
import { speciesName } from '@core/session/speciesKey';
import { summarizeSources } from '@core/session/summarizeSources';
import { isInTown } from '@core/training/isInTown';
import type {
  InGameBoss,
  InGameCharacter,
  InGameKills,
  InGameTraining,
  ManaShield,
} from '@shared/views/GameViewCharacter';

const CITY_SCENARIO = 'main-city';

/** To the minute, so the message's travel time doesn't make each one look like a change. */
function toMinute(timestamp: number | null): number | null {
  return timestamp === null ? null : Math.round(timestamp / 60_000) * 60_000;
}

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

/** `endsAt` to the second, as the mana shield's. */
function toBoss(boss: SessionState['boss']): InGameBoss | null {
  if (!boss) return null;

  const { name, healthPercent, endsAt, isDefeated } = boss;

  return {
    name,
    healthPercent,
    endsAt: endsAt === null ? null : Math.round(endsAt / 1000) * 1000,
    isDefeated,
  };
}

function toTraining({ training, skillPercents }: SessionState): InGameTraining | null {
  if (!training) return null;

  const { skill, etaMs, isExercise } = training;

  return {
    skill,
    etaMs,
    isExercise,
    percent: skill === null ? null : (skillPercents?.[skill] ?? null),
  };
}

/** The backpack and the equipment, in hundredths of an oz. */
function carriedWeight(carried: NonNullable<SessionState['carried']>): number {
  const sum = (weights: Record<string | number, number>): number =>
    Object.values(weights).reduce((total, weight) => total + weight, 0);

  return sum(carried.backpack) + sum(carried.equipment);
}

function toSources(hunt: HuntTally): {
  damageBySource: Record<string, number>;
  healingBySource: Record<string, number>;
} {
  const { damage, healing } = summarizeSources(hunt);

  return { damageBySource: damage, healingBySource: healing };
}

/** Each species killed, named and drawn as the game showed it. */
function toKills(hunt: HuntTally, state: SessionState): Record<string, InGameKills> {
  const kills: Record<string, InGameKills> = {};
  for (const [species, count] of Object.entries(hunt.killsBySpecies)) {
    const look = state.monsterLooks[species];
    kills[species] = {
      name: look?.name ?? speciesName(species),
      count,
      look: look
        ? { outfitId: look.outfitId, outfitColors: look.outfitColors && { ...look.outfitColors } }
        : null,
    };
  }

  return kills;
}

/**
 * What the window shows of a session: only what's on screen, in whole percents, so a message
 * that changes nothing visible (a party's damage counters) sends nothing.
 */
export function toInGameCharacter(state: SessionState, now = Date.now()): InGameCharacter | null {
  const { player, vitals, progress, party, scenarioId, huntNames, playerId, hunt } = state;
  if (!player.name) return null;

  return {
    playerId,
    name: player.name,
    level: player.level,
    vocation: player.vocation,
    healthPercent: vitals ? toPercent(vitals.health, vitals.maxHealth) : null,
    manaPercent: vitals ? toPercent(vitals.mana, vitals.maxMana) : null,
    stats: vitals && {
      health: vitals.health,
      maxHealth: vitals.maxHealth,
      mana: vitals.mana,
      maxMana: vitals.maxMana,
      experience: progress?.experience ?? null,
      experienceNeeded: progress?.experienceNeeded ?? null,
      staminaMinutes: progress ? Math.floor(progress.staminaMs / 60_000) : null,
      isStaminaDraining: progress?.isStaminaDraining ?? false,
      hasTwitchStamina: state.statusIds.includes('twitch-stamina'),
      capacity: state.capacity,
      freeCapacity:
        state.capacity === null || !state.carried
          ? null
          : state.capacity - carriedWeight(state.carried),
    },
    manaShield: toManaShield(vitals, now),
    huntName: (scenarioId && huntNames[scenarioId]) || null,
    boss: toBoss(state.boss),
    isInCity: scenarioId === CITY_SCENARIO,
    isInTown: isInTown(scenarioId),
    training: toTraining(state),
    party:
      party?.members.map((member) => ({ ...member, isLeader: member.id === party.leaderId })) ??
      null,
    partyLeaderId: party?.leaderId ?? null,
    huntSessionEndsAt: toMinute(state.huntSessionEndsAt),
    isPremium: state.isPremium,
    isPartyLeader: party !== null && party.leaderId === playerId,
    hunt: hunt && {
      startedAt: hunt.startedAt,
      countingSince: hunt.countingSince,
      endedAt: hunt.endedAt,
      experienceByPlayer: { ...hunt.experienceByPlayer },
      damage: hunt.damage,
      ...toSources(hunt),
      weaponNames: { ...hunt.weaponNames },
      lootValue: valueOfItems(hunt.lootByItem, state),
      waste: valueOfItems(hunt.suppliesByItem, state),
      kills: toKills(hunt, state),
    },
    ammoItemIds: [...state.ammoItemIds],
  };
}
