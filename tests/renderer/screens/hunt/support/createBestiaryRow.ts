import type { BestiaryHuntRow } from '@renderer/screens/hunt/route/listBestiaryRows';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';

/** A row of the Route page: a monster in a hunt. Without the fields given, it has no value to show. */
export function createBestiaryRow(
  huntName: string,
  monsterName: string,
  fields: Partial<BestiaryHuntRow> = {},
): BestiaryHuntRow {
  return {
    hunt: createHuntSummary({ id: huntName, name: huntName }),
    monster: createHuntMonster(monsterName, { bestiaryId: monsterName }),
    difficulty: null,
    lapMs: null,
    step: null,
    inHuntMs: null,
    laps: null,
    onRouteMs: null,
    ...fields,
  };
}
