import type { ActionKind } from './allowedChecks';

/** Which actions the game's dialog offers "Ignore monsters" for. */
export function canIgnoreMonsters({ group }: ActionKind): boolean {
  return ['attack', 'area', 'rune', 'single-rune'].includes(group);
}
