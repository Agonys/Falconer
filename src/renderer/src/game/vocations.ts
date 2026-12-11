/** The game's vocations, with the short names players use for them. */
const VOCATION_ABBREVIATIONS = {
  None: 'N',
  Knight: 'K',
  Paladin: 'P',
  Druid: 'D',
  Sorcerer: 'S',
  'Elite Knight': 'EK',
  'Royal Paladin': 'RP',
  'Elder Druid': 'ED',
  'Master Sorcerer': 'MS',
} as const;

export type Vocation = keyof typeof VOCATION_ABBREVIATIONS;

/** The game promotes a vocation at this level: a druid becomes an elder druid. */
const PROMOTION_LEVEL = 20;

const VOCATIONS_BY_GAME_NAME: Record<string, { base: Vocation; promoted: Vocation }> = {
  knight: { base: 'Knight', promoted: 'Elite Knight' },
  paladin: { base: 'Paladin', promoted: 'Royal Paladin' },
  druid: { base: 'Druid', promoted: 'Elder Druid' },
  sorcerer: { base: 'Sorcerer', promoted: 'Master Sorcerer' },
};

/** The game's own vocation (`druid`) at a level, as players name it. Unknown: `None`. */
export function readGameVocation(gameName: string | null, level: number | null): Vocation {
  const vocations = gameName ? VOCATIONS_BY_GAME_NAME[gameName] : undefined;
  if (!vocations) return 'None';

  return (level ?? 0) >= PROMOTION_LEVEL ? vocations.promoted : vocations.base;
}

export function abbreviateVocation(vocation: Vocation): string {
  return VOCATION_ABBREVIATIONS[vocation];
}
