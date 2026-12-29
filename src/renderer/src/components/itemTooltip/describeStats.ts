import type { ItemStats } from '@shared/views/Cyclopedia';

export interface StatRow {
  label: string;
  value: string;
  /** It takes something away. */
  isLoss?: boolean;
}

export interface ElementDamage {
  element: string;
  damage: number;
}

export interface ItemStatRows {
  core: StatRow[];
  /** Said beside the attack, or in a row of its own without one. */
  element: ElementDamage | null;
  bonuses: StatRow[];
}

const SKILL_LABELS: Record<string, string> = {
  fist: 'Fist fighting',
  club: 'Club fighting',
  sword: 'Sword fighting',
  axe: 'Axe fighting',
  distance: 'Distance fighting',
  shielding: 'Shielding',
  fishing: 'Fishing',
  magic: 'Magic Level',
};

const PROTECTION_NAMES: Record<string, string> = {
  lifedrain: 'Life Drain',
  manadrain: 'Mana Drain',
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function signed(label: string, value: number, unit = ''): StatRow {
  const sign = value < 0 ? '−' : '+';

  return { label, value: `${sign}${Math.abs(value)}${unit}`, isLoss: value < 0 };
}

function describeCore(item: ItemStats): StatRow[] {
  const rows: [string, number][] = [
    ['Attack', item.attack],
    ['Range', item.range],
    ['Defense', item.defense],
    ['Armor', item.armor],
  ];
  const core = rows.flatMap(([label, value]) => (value ? [{ label, value: String(value) }] : []));
  if (item.speedBonus) core.push(signed('Speed', item.speedBonus));

  return core;
}

function describeRegeneration({ regeneration }: ItemStats): StatRow[] {
  if (!regeneration) return [];

  // Multipliers: one of 1 changes nothing.
  const rows: [string, number][] = [
    ['HP regeneration', regeneration.health],
    ['Mana regeneration', regeneration.mana],
  ];

  return rows.flatMap(([label, times]) =>
    times && times !== 1 ? [{ label, value: `×${times}`, isLoss: times < 1 }] : [],
  );
}

function describeBonuses(item: ItemStats): StatRow[] {
  const percents: [string, number][] = [
    ['Critical hit chance', item.criticalChance],
    ['Critical extra damage', item.criticalExtra],
    ['Life leech', item.lifeLeech],
    ['Mana leech', item.manaLeech],
  ];
  const skills = Object.entries(item.skillBonuses).map(([skill, bonus]) =>
    signed(SKILL_LABELS[skill] ?? capitalize(skill), bonus),
  );
  const protections = Object.entries(item.protection).map(([element, percent]) => {
    const name = PROTECTION_NAMES[element.toLowerCase()] ?? capitalize(element);

    return signed(`${name} protection`, percent, '%');
  });

  return [
    ...skills,
    ...(item.magicLevelBonus ? [signed('Magic Level', item.magicLevelBonus)] : []),
    ...describePerfectShot(item),
    ...describeRegeneration(item),
    ...protections,
    ...percents.flatMap(([label, value]) => (value ? [signed(label, value, '%')] : [])),
  ];
}

function describePerfectShot({ perfectShot }: ItemStats): StatRow[] {
  if (!perfectShot) return [];

  const { damage, range } = perfectShot;

  return [{ label: 'Perfect shot', value: `+${damage} at ${range} sqm` }];
}

/** An item's numbers and what it adds, as its tooltip's first two sections say them. */
export function describeStats(item: ItemStats): ItemStatRows {
  const { elementalDamage, elementalType } = item;
  const element = elementalDamage
    ? { element: elementalType ?? 'elemental', damage: elementalDamage }
    : null;

  return { core: describeCore(item), element, bonuses: describeBonuses(item) };
}
