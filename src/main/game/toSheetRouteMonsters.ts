import type { SessionState } from '@core/session/SessionState';
import type { SheetMonster } from '@shared/views/CharacterSheet';
import { toSheetMonsters } from './toSheetMonsters';

/**
 * The game's "Route bestiary": the monsters of the route's other hunts, from the next one on, each
 * once and none of the hunt the character is in. Empty without a route.
 */
export function toSheetRouteMonsters({
  huntRouteRun,
  hunts,
  scenarioId,
}: SessionState): SheetMonster[] {
  if (!huntRouteRun || !hunts) return [];

  const { huntIds, current } = huntRouteRun;
  const others = [...huntIds.slice(current + 1), ...huntIds.slice(0, current)];
  const monstersOf = (huntId: string | null) =>
    toSheetMonsters(hunts.find(({ id }) => id === huntId)?.monsters ?? []);
  const listed = new Set(monstersOf(scenarioId).map(({ id }) => id));
  const found: SheetMonster[] = [];
  for (const monster of others.flatMap(monstersOf)) {
    if (listed.has(monster.id)) continue;

    listed.add(monster.id);
    found.push(monster);
  }

  return found;
}
