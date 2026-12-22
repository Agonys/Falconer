import type { GameMessage } from '@core/protocol/messageTypes';
import type { DispatchState } from './DispatchState';
import {
  createAutoLootMessage,
  createImportLootMessage,
  createLootCodeMessage,
  createMarkMessage,
} from './dispatchMessages';
import type { LootClick } from './LootClick';

/** The message the click sends, over our socket or through the page; null: it can't be sent. */
export function createLootClickMessage(
  dispatch: DispatchState,
  click: LootClick,
): GameMessage | null {
  switch (click.type) {
    case 'mark':
      return createMarkMessage(click.itemId, click.destination);
    case 'take':
      return createAutoLootMessage(dispatch.disabledLootIds, click.itemIds, click.isTaken);
    case 'mark-all':
      if (!dispatch.markedItemIds) return null;

      return createImportLootMessage(
        dispatch.disabledLootIds,
        click.itemIds,
        click.destination,
        click.listedCount,
      );
    case 'import':
      return createLootCodeMessage(click.entries, click.listedCount);
  }
}
