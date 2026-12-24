import { speciesName } from '@core/session/speciesKey';

/** `daily-boss-status` names no boss: these are the names its id doesn't spell (`bosstiary`'s). */
const NAMES: Record<string, string> = {
  oberon: 'Grand Master Oberon',
  urmahlullu: 'Urmahlullu the Immaculate',
  timira: 'Timira the Many-Headed',
  izcandarTheBanished: 'Izcandar The Banished',
  fearFeaster: 'The Fear Feaster',
  dreadMaiden: 'The Dread Maiden',
  unwelcome: 'The Unwelcome',
  goshnarsHatred: "Goshnar's Hatred",
  goshnarsMalice: "Goshnar's Malice",
  goshnarsSpite: "Goshnar's Spite",
  goshnarsCruelty: "Goshnar's Cruelty",
  goshnarsGreed: "Goshnar's Greed",
  paleWorm: 'The Pale Worm',
  theBaronFromBelow: 'The Baron from Below',
};

export function dailyBossName(bossId: string): string {
  return NAMES[bossId] ?? speciesName(bossId);
}
