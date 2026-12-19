/*
 * How Insight's Overview lays its cards out: never narrower than about 420px, and four of them
 * as 2×2 or 4×1, not 3+1. Whole class names, so Tailwind finds them.
 */

/** The page's columns, by how many of our characters are in the game. */
const PAGE_COLUMNS = [
  'grid-cols-1',
  'grid-cols-1 @min-[860px]:grid-cols-2',
  'grid-cols-1 @min-[860px]:grid-cols-2 @min-[1280px]:grid-cols-3',
  'grid-cols-1 @min-[860px]:grid-cols-2 @min-[1700px]:grid-cols-4',
];

/** A party frame's columns, by how many of ours it holds: its own width counts. */
const FRAME_COLUMNS = [
  'grid-cols-1',
  'grid-cols-1 @min-[820px]:grid-cols-2',
  'grid-cols-1 @min-[820px]:grid-cols-2 @min-[1240px]:grid-cols-3',
  'grid-cols-1 @min-[820px]:grid-cols-2 @min-[1660px]:grid-cols-4',
];

function byCount(classes: string[], count: number): string {
  return classes[Math.min(Math.max(count, 1), classes.length) - 1];
}

export function pageColumnsClass(characterCount: number): string {
  return byCount(PAGE_COLUMNS, characterCount);
}

export function frameColumnsClass(characterCount: number): string {
  return byCount(FRAME_COLUMNS, characterCount);
}

/** The page columns a party frame takes: one for each of ours in it, as far as there are. */
export function frameSpanClass(ownCount: number, characterCount: number): string {
  if (ownCount >= characterCount) return 'col-span-full';
  if (ownCount === 1) return '';
  if (ownCount === 2) return '@min-[860px]:col-span-2';

  return '@min-[860px]:col-span-2 @min-[1700px]:col-span-3';
}
