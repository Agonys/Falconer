import type { GameMessage } from '@core/protocol/messageTypes';
import type { CarriedItem } from '@core/session/SessionState';
import type { ItemPlace } from './ItemClick';
import type { ItemContainers } from './ItemContainers';
import { toMessagePlace } from './toMessagePlace';

/** The stack of the same kind, else the first empty slot; null: neither. */
function findRoom(items: (CarriedItem | null)[], item: CarriedItem): number | null {
  const same = items.findIndex((other) => other?.kindId === item.kindId && other.isStackable);
  const index = same !== -1 ? same : items.indexOf(null);

  return index === -1 ? null : index;
}

/** Where a part of a stack goes, as the game picks it. */
function findDestination(
  containers: ItemContainers,
  item: CarriedItem,
  from: ItemPlace,
  lootDestination: 'backpack' | 'satchel' | undefined,
): (ItemPlace & { uid?: number }) | null {
  const into = (container: 'depot' | 'backpack' | 'satchel') => {
    const items = containers[container] ?? [];
    const index = findRoom(items, item);

    return index === null ? null : toMessagePlace({ container, index }, items[index]?.uid);
  };
  if (from.container !== 'depot') return into('depot');

  return (lootDestination === 'satchel' && into('satchel')) || into('backpack');
}

/**
 * "Store" and "Withdraw", as the game's depot window sends them: all of it with `equip-item`,
 * which moves it across while the depot is open, a part with `move-item`.
 */
export function createDepotTransferMessage(
  containers: ItemContainers,
  item: CarriedItem,
  from: ItemPlace,
  { count, stackCount }: { count: number; stackCount: number },
  lootDestination?: 'backpack' | 'satchel',
): GameMessage | null {
  if (!containers.depot || from.container === 'equipment') return null;
  if (item.count !== stackCount || count < 1 || count > stackCount) return null;

  const ref = toMessagePlace(from, item.uid);
  if (count === stackCount) return { type: 'equip-item', ref };
  if (!item.isStackable) return null;

  const to = findDestination(containers, item, from, lootDestination);

  return to ? { type: 'move-item', from: ref, to, count } : null;
}
