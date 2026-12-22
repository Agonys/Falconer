import { findItem } from '@core/inventory/findItem';
import type { ItemContainers } from '@core/inventory/ItemContainers';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { AccountChestAction } from './AccountChestAction';
import type { AccountChestState } from './AccountChestState';
import { chestExpansionPrice, chestSlotPrice } from './accountChestPrices';

/** `count` of a stack: absent for all of it, as the game's window sends it. */
function toCount(count: number, stackCount: number): { count?: number } {
  return count === stackCount ? {} : { count };
}

function isAmount(count: number, stackCount: number): boolean {
  return count >= 1 && count <= stackCount;
}

/** From a bag only: the depot's own items aren't on screen in the chest's tab. */
function createDepositMessage(
  containers: ItemContainers,
  { target, count, stackCount }: Extract<AccountChestAction, { type: 'deposit-item' }>,
): GameMessage | null {
  const { place, uid } = target;
  if (place.container !== 'backpack' && place.container !== 'satchel') return null;

  const item = findItem(containers, place);
  if (!item || item.uid !== uid || item.count !== stackCount) return null;
  if (!isAmount(count, stackCount)) return null;

  const from = { container: place.container, index: place.index };

  return { type: 'account-chest', op: 'deposit-item', from, ...toCount(count, stackCount) };
}

function createWithdrawMessage(
  chest: AccountChestState,
  { pileId, count, stackCount, to }: Extract<AccountChestAction, { type: 'withdraw-item' }>,
): GameMessage | null {
  const pile = chest.piles.find(({ id }) => id === pileId);
  if (!pile || pile.item.count !== stackCount || !isAmount(count, stackCount)) return null;

  return {
    type: 'account-chest',
    op: 'withdraw-item',
    pileId,
    ...toCount(count, stackCount),
    ...(to && { to }),
  };
}

/**
 * The message a click in the Account chest tab sends, as the game's own window does; null when
 * the chest is busy or isn't as the player saw it.
 */
export function createAccountChestMessage(
  chest: AccountChestState | null,
  containers: ItemContainers | null,
  action: AccountChestAction,
): GameMessage | null {
  if (action.type === 'open') return { type: 'account-chest', op: 'open' };
  if (!chest || chest.isBusy) return null;

  switch (action.type) {
    case 'deposit-item':
      return containers && createDepositMessage(containers, action);
    case 'withdraw-item':
      return createWithdrawMessage(chest, action);
    case 'deposit-gold':
    case 'withdraw-gold':
      if (!Number.isSafeInteger(action.amount) || action.amount < 1) return null;

      return { type: 'account-chest', op: action.type, amount: action.amount };
    case 'unlock-slot':
      if (action.slot !== chest.slots + 1 || chestSlotPrice(action.slot) === null) return null;

      return { type: 'account-chest', op: action.type, slot: action.slot };
    case 'unlock-gold':
      if (action.phase !== chest.goldPhase + 1) return null;
      if (chestExpansionPrice(action.phase) === null) return null;

      return { type: 'account-chest', op: action.type, phase: action.phase };
  }
}
