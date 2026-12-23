import type { ItemStats } from '@shared/views/Cyclopedia';
import type { TooltipItem } from './tooltipItem';
import type { Wearer } from './wearerContext';

export type Verdict = 'better' | 'worse';

/** Past this many points over 10, a weapon skill's weight grows in a straight line. */
const EXPONENTIAL_POINTS = 130;
/** The points that double it. */
const DOUBLING_POINTS = 36;

function sumBonuses({ skillBonuses }: ItemStats): number {
  return Object.values(skillBonuses).reduce((sum, bonus) => sum + bonus, 0);
}

function weighDefense({ defense }: ItemStats): number {
  return defense ** 1.8 / 100 + defense;
}

function weighArmor({ armor }: ItemStats): number {
  return armor ** 2.3 / 80 + armor;
}

/** How much the character's skill, with this weapon in hand, makes of its damage. */
function weighSkill(weapon: ItemStats, worn: ItemStats | null, wearer: Wearer): number {
  const id = weapon.attackSkill ?? '';
  const skill = wearer.skills.find((own) => own.id === id);
  if (!skill) return 1;

  const level =
    skill.level + skill.bonus - (worn?.skillBonuses[id] ?? 0) + (weapon.skillBonuses[id] ?? 0);
  const points = Math.max(0, level - 10);
  const curved = 2 ** (Math.min(points, EXPONENTIAL_POINTS) / DOUBLING_POINTS);
  const beyond = Math.max(0, points - EXPONENTIAL_POINTS);

  return curved * (1 + (Math.LN2 / DOUBLING_POINTS) * beyond);
}

/** What counts, most first: the first that differs decides. */
function score(slot: string, item: ItemStats, worn: ItemStats, wearer: Wearer): number[] {
  if (slot === 'weapon') {
    const damage = (item.attack + item.elementalDamage) * weighSkill(item, worn, wearer);

    return [damage, weighDefense(item), sumBonuses(item)];
  }
  if (slot === 'shield') return [weighDefense(item), weighArmor(item), sumBonuses(item)];

  return [weighArmor(item), item.speedBonus, sumBonuses(item)];
}

/**
 * Whether an item beats the one worn in its slot, by the game's own comparison; null where the
 * game marks neither.
 */
export function compareWithWorn(item: TooltipItem, wearer: Wearer | null): Verdict | null {
  const { stats } = item;
  const slot = stats?.slot ?? item.slot;
  if (!stats || !slot || !wearer) return null;

  const worn = wearer.equipment[slot] ?? null;
  const isWorn = worn && (worn === item || (item.uid !== undefined && worn.uid === item.uid));
  if (isWorn) return null;
  if (slot === 'shield' && wearer.equipment.weapon?.stats.twoHanded) return null;
  if (slot === 'weapon' && !stats.attackSkill) return null;
  if (slot === 'weapon' && worn && !worn.stats.attackSkill) return null;
  if (!worn) return 'better';

  const own = score(slot, stats, worn.stats, wearer);
  const other = score(slot, worn.stats, worn.stats, wearer);
  // Giving up a shield for both hands, only the damage counts.
  const isForShield = slot === 'weapon' && stats.twoHanded && Boolean(wearer.equipment.shield);
  const counted = isForShield ? 1 : own.length;
  const decider = own.slice(0, counted).findIndex((value, index) => value !== other[index]);
  if (decider < 0) return null;

  return own[decider] > other[decider] ? 'better' : 'worse';
}
