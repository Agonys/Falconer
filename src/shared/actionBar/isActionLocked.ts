import type { ActionPlayer, CatalogAction } from '@shared/views/ActionBar';

/**
 * The character can't use it: another vocation, or a level or magic level not reached. What
 * isn't known doesn't lock, and neither does the Wheel of Destiny, which no message tells of.
 */
export function isActionLocked(action: CatalogAction, player: ActionPlayer): boolean {
  const { vocations, level, magicLevel } = action;
  if (vocations && player.vocation !== null && !vocations.includes(player.vocation)) return true;
  if (level !== undefined && player.level !== null && player.level < level) return true;

  return magicLevel !== undefined && player.magicLevel !== null && player.magicLevel < magicLevel;
}
