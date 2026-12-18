import type { ItemStats } from '@shared/views/Cyclopedia';

const MINUTE_MS = 60_000;

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

/** What an item does, a line each, as its tooltip says it; nothing for what it lacks. */
export function describeItem(item: ItemStats): string[] {
  const { regeneration } = item;
  const lines = [
    item.attack && `Attack ${item.attack}`,
    item.elementalDamage && `+${item.elementalDamage} ${item.elementalType ?? 'elemental'} damage`,
    item.defense && `Defense ${item.defense}`,
    item.armor && `Armor ${item.armor}`,
    item.range && `Range ${item.range}`,
    item.twoHanded && 'Two-handed',
    ...Object.entries(item.skillBonuses).map(([skill, bonus]) => `${signed(bonus)} ${skill}`),
    item.magicLevelBonus && `${signed(item.magicLevelBonus)} magic level`,
    item.speedBonus && `${signed(item.speedBonus)} speed`,
    ...Object.entries(item.protection).map(
      ([element, percent]) => `Protection ${element} ${signed(percent)}%`,
    ),
    item.lifeLeech && `Life leech ${item.lifeLeech}%`,
    item.manaLeech && `Mana leech ${item.manaLeech}%`,
    item.criticalChance && `Critical hit chance ${item.criticalChance}%`,
    item.criticalExtra && `Critical extra damage ${item.criticalExtra}%`,
    regeneration && `Regenerates ${regeneration.health} health, ${regeneration.mana} mana`,
    item.charges && `${item.charges} charges`,
    item.durationMs && `Lasts ${Math.round(item.durationMs / MINUTE_MS)} min`,
    item.imbuementSlots && `Imbuement slots: ${item.imbuementSlots}`,
    item.classification && `Classification ${item.classification}`,
  ];

  return lines.filter((line): line is string => Boolean(line));
}
