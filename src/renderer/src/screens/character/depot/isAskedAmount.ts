import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ChestMove } from './describeChestMove';

/** Whether the game asks how many go, before moving a stack into or out of the chest. */
export function isAskedAmount(move: ChestMove, item: SheetItem): boolean {
  if (item.count <= 1) return false;
  if (move.type === 'deposit-item') return true;

  return item.isStackable === true || (!item.stats.charges && item.tier === undefined);
}
