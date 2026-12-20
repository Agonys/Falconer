import type { GameMessage } from '@core/protocol/messageTypes';
import type { Attributes, SkillLevel } from '@core/session/SessionState';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

/** The skills the game's character card shows, in its order (no fishing), before magic level. */
const SKILL_IDS = ['fist', 'club', 'sword', 'axe', 'distance', 'shielding'];

/** `skills` and `skillBonuses` by skill, then magic level, whose bonus is counted in it. */
function readSkills(message: GameMessage): SkillLevel[] | null {
  const { skills, skillBonuses, magicLevel, magicLevelBonus } = message;
  if (!isRecord(skills) || !isRecord(skillBonuses)) return null;
  if (!isFiniteNumber(magicLevel) || !isFiniteNumber(magicLevelBonus)) return null;

  const read = SKILL_IDS.flatMap((id) => {
    const level = skills[id];
    const bonus = skillBonuses[id] ?? 0;

    return isFiniteNumber(level) && isFiniteNumber(bonus) ? [{ id, level, bonus }] : [];
  });
  if (read.length !== SKILL_IDS.length) return null;

  return [...read, { id: 'magic', level: magicLevel - magicLevelBonus, bonus: magicLevelBonus }];
}

/** What `player-stats` says of skills, combat and forge dust; null when any of it is wrong. */
export function readAttributes(message: GameMessage): Attributes | null {
  const { combat, forgeDust, forgeDustCap } = message;
  const skills = readSkills(message);
  if (!skills || !isRecord(combat)) return null;
  if (!isFiniteNumber(forgeDust) || !isFiniteNumber(forgeDustCap)) return null;

  const { attackMin, attackMax, armor, defense, bestiaryDamage } = combat;
  if (!isFiniteNumber(attackMin) || !isFiniteNumber(attackMax)) return null;
  if (!isFiniteNumber(armor) || !isFiniteNumber(defense)) return null;

  return {
    skills,
    attackMin,
    attackMax,
    armor,
    defense,
    // As the game reads it: none when not said.
    bestiaryDamage: isFiniteNumber(bestiaryDamage) ? bestiaryDamage : 0,
    forgeDust,
    forgeDustCap,
  };
}
