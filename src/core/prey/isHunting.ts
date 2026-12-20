const CITY_SCENARIO_ID = 'main-city';

/** Prey time runs only on a hunt: in the city it stands still (seen in the recordings). */
export function isHunting(scenarioId: string | null): boolean {
  return scenarioId !== null && scenarioId !== CITY_SCENARIO_ID;
}
