import type { HuntSummary } from '@shared/views/HuntSummary';

/** How many monsters a hunt's tile draws; the rest are only counted. */
const TILE_MONSTERS = 2;

/** The monsters on a hunt's tile, the one the game shows as its face first. */
export function pickTileMonsters({ monsters, portraitIndex }: HuntSummary): {
  shown: HuntSummary['monsters'];
  moreCount: number;
} {
  const face = monsters[portraitIndex];
  const ordered = face ? [face, ...monsters.filter((monster) => monster !== face)] : monsters;
  const shown = ordered.slice(0, TILE_MONSTERS);

  return { shown, moreCount: monsters.length - shown.length };
}
