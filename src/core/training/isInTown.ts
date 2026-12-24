/** As the game counts town: where training can start. */
const TOWN_SCENARIO_IDS = ['main-city', 'training-ground'];

export function isInTown(scenarioId: string | null): boolean {
  return scenarioId !== null && TOWN_SCENARIO_IDS.includes(scenarioId);
}
