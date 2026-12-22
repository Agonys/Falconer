import { Logger } from '@renderer/utils/Logger';
import type { ItemClickRequest } from '@shared/views/ItemClick';

/** One click in an item's menu: at most one message. */
export function sendItemClick(request: ItemClickRequest): void {
  window.falconer
    .invoke('game-views:item-click', request)
    .catch((error: unknown) => Logger.error('item click not sent', error));
}
