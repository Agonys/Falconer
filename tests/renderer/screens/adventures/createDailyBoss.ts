import type { DailyBoss } from '@shared/views/DailyBosses';

/** An open boss of made-up data, with what a test says different. */
export function createDailyBoss(changes: Partial<DailyBoss> = {}): DailyBoss {
  return {
    id: 'jaul',
    name: 'Jaul',
    outfitId: 1,
    outfitColors: null,
    outfitAddons: 0,
    locked: null,
    availableAt: null,
    minLevel: 150,
    killsRequired: 0,
    kills: 0,
    isKillTotal: false,
    species: [],
    key: null,
    bossesMissing: [],
    loot: [],
    classification: 2,
    stars: 0,
    ...changes,
  };
}
