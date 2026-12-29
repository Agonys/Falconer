import type { ItemStats } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toNumber(value: unknown): number {
  return isFiniteNumber(value) ? value : 0;
}

function toNumbers(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, number] => isFiniteNumber(entry[1])),
  );
}

function toRegeneration(value: unknown): ItemStats['regeneration'] {
  if (!isRecord(value)) return null;

  return { health: toNumber(value.health), mana: toNumber(value.mana) };
}

function toPerfectShot(value: unknown): ItemStats['perfectShot'] {
  if (!isRecord(value)) return undefined;

  const { damage, range } = value;

  return isFiniteNumber(damage) && isFiniteNumber(range) ? { damage, range } : undefined;
}

/** One item of `cyclopedia-catalog`; null without an id and a name. */
export function toItemStats(item: unknown): ItemStats | null {
  if (!isRecord(item) || !isFiniteNumber(item.itemId) || !isString(item.name)) return null;

  const perfectShot = toPerfectShot(item.perfectShot);

  return {
    name: item.name,
    ...(isString(item.slot) && { slot: item.slot }),
    ...(isString(item.attackSkill) && { attackSkill: item.attackSkill }),
    ...(isString(item.ammoType) && { ammoType: item.ammoType }),
    attack: toNumber(item.attack),
    defense: toNumber(item.defense),
    armor: toNumber(item.armor),
    weight: toNumber(item.weight),
    range: toNumber(item.range),
    classification: toNumber(item.classification),
    imbuementSlots: toNumber(item.imbuementSlots),
    charges: toNumber(item.charges),
    durationMs: toNumber(item.durationMs),
    magicLevelBonus: toNumber(item.magicLevelBonus),
    speedBonus: toNumber(item.speedBonus),
    elementalDamage: toNumber(item.elementalDamage),
    elementalType: isString(item.elementalType) ? item.elementalType : null,
    lifeLeech: toNumber(item.lifeLeech),
    manaLeech: toNumber(item.manaLeech),
    criticalChance: toNumber(item.criticalChance),
    criticalExtra: toNumber(item.criticalExtra),
    ...(perfectShot && { perfectShot }),
    twoHanded: item.twoHanded === true,
    skillBonuses: toNumbers(item.skillBonuses),
    protection: toNumbers(item.protection),
    regeneration: toRegeneration(item.regeneration),
  };
}
