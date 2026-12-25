import { defineHandler } from '@core/messages/defineHandler';
import { toElements } from '@core/messages/toElements';
import { toItemStats } from '@core/messages/toItemStats';
import { toLootRarity } from '@core/messages/toLootRarity';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import type { MonsterDrop, MonsterStats } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toDrops(value: unknown): MonsterDrop[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((drop) => {
    if (!isRecord(drop) || !isFiniteNumber(drop.itemId)) return [];

    const rarity = toLootRarity(drop.rarity);
    const max = isFiniteNumber(drop.max) ? drop.max : null;

    return rarity ? [{ itemId: drop.itemId, rarity, max }] : [];
  });
}

function toStats(monster: Record<string, unknown>): MonsterStats | null {
  const { maxHealth, experience, speed, attack, loot, killsRequired, bestiaryClass } = monster;
  const { name, outfitId, outfitColors } = monster;
  if (!isString(name) || !isFiniteNumber(outfitId)) return null;
  if (!isFiniteNumber(maxHealth) || !isFiniteNumber(experience)) return null;
  if (!isFiniteNumber(speed) || !isFiniteNumber(killsRequired) || !isRecord(attack)) return null;

  const { min, max, intervalMs } = attack;
  if (!isFiniteNumber(min) || !isFiniteNumber(max) || !isFiniteNumber(intervalMs)) return null;

  return {
    name,
    outfitId,
    outfitColors: toOutfitColors(outfitColors),
    maxHealth,
    experience,
    speed,
    attack: { min, max, intervalMs },
    elements: toElements(monster.elements),
    drops: toDrops(loot),
    bestiaryClass: isString(bestiaryClass) ? bestiaryClass : '',
    killsRequired,
  };
}

/**
 * The game's Cyclopedia, the answer to `cyclopedia-request` (the game's page asks for it at each
 * entry): the monsters' statistics and the items', for minimal mode's hunt details.
 */
export const cyclopediaCatalog = defineHandler('cyclopedia-catalog', (message, state) => {
  if (!Array.isArray(message.monsters)) return false;

  const monsters = message.monsters.flatMap((monster) => {
    if (!isRecord(monster) || !isString(monster.id)) return [];

    const stats = toStats(monster);

    return stats ? [[monster.id, stats] as const] : [];
  });
  // Monsters sent and none read: their shape changed.
  if (monsters.length === 0) return message.monsters.length === 0 ? undefined : false;

  const entries = Array.isArray(message.items) ? message.items : [];
  const items = entries.flatMap((item) => {
    const stats = toItemStats(item);

    return stats ? [[(item as { itemId: number }).itemId, stats] as const] : [];
  });
  state.cyclopedia = { monsters: Object.fromEntries(monsters), items: Object.fromEntries(items) };
});
