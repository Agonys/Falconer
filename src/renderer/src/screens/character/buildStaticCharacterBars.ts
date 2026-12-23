import type { CharacterBar } from './buildCharacterBars';

const UNKNOWN_AMOUNTS = '— / —';

/** The bar at a place: what's known of it, else an empty one saying so. */
function findBar(bars: CharacterBar[], color: string, label: string): CharacterBar {
  const bar = bars.find((candidate) => candidate.color === color);

  return bar ?? { label, color, percent: 0, value: UNKNOWN_AMOUNTS };
}

/** The static layout's four bars: all there, in the same order, whatever the game has said. */
export function buildStaticCharacterBars(bars: CharacterBar[]): CharacterBar[] {
  const experience = findBar(bars, 'bg-experience', 'Next level');

  return [
    findBar(bars, 'bg-health-full', 'Health'),
    findBar(bars, 'bg-mana', 'Mana'),
    { ...experience, parts: experience.parts ?? { amounts: UNKNOWN_AMOUNTS, percent: '—' } },
    findBar(bars, 'bg-stamina', 'Stamina'),
  ];
}
