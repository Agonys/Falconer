/** The game's vocations, with the short names players use for them. */
export const VOCATION_ABBREVIATIONS = {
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

export function abbreviateVocation(vocation: Vocation): string {
  return VOCATION_ABBREVIATIONS[vocation];
}
