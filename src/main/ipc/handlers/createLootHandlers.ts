import type { LootService } from '@main/game/dispatch/LootService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import { DISPATCH_DESTINATIONS } from '@shared/dispatchLoot/buildDispatchRows';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import { MAX_LOOT_CODE_ENTRIES } from '@shared/lootCode/lootCodeFormat';
import type { DispatchDestination, SellRules } from '@shared/views/DispatchLoot';
import { isIndex } from './isIndex';
import { isSlotRequest } from './isSlotRequest';

type LootChannel =
  | 'game-views:dispatch-mark'
  | 'game-views:loot-view'
  | 'game-views:loot-take'
  | 'game-views:loot-mark-all'
  | 'game-views:loot-import'
  | 'game-views:dispatch-loot'
  | 'game-views:dispatch-skip'
  | 'game-views:dispatch-rules';

function isDispatchMarkRequest(
  request: unknown,
): request is { slotId: string; itemId: number; destination: DispatchDestination | null } {
  const { itemId, destination } = Object(request) as { itemId?: unknown; destination?: unknown };

  return (
    isSlotRequest(request) &&
    isIndex(itemId) &&
    (destination === null || DISPATCH_DESTINATIONS.includes(destination as DispatchDestination))
  );
}

function isItemIds(value: unknown): value is number[] {
  return Array.isArray(value) && value.length > 0 && value.every(isIndex);
}

function isLootTakeRequest(
  request: unknown,
): request is { slotId: string; itemIds: number[]; isTaken: boolean } {
  const { itemIds, isTaken } = Object(request) as { itemIds?: unknown; isTaken?: unknown };

  return isSlotRequest(request) && isItemIds(itemIds) && typeof isTaken === 'boolean';
}

function isMarkAllRequest(request: unknown): request is {
  slotId: string;
  itemIds: number[];
  destination: DispatchDestination;
  listedCount: number;
} {
  const { itemIds, destination, listedCount } = Object(request) as {
    itemIds?: unknown;
    destination?: unknown;
    listedCount?: unknown;
  };

  return (
    isSlotRequest(request) &&
    isItemIds(itemIds) &&
    isIndex(listedCount) &&
    DISPATCH_DESTINATIONS.includes(destination as DispatchDestination)
  );
}

function isSellRulesRequest(request: unknown): request is { slotId: string; rules: SellRules } {
  const rules = Object((Object(request) as { rules?: unknown }).rules) as Partial<SellRules>;

  return (
    isSlotRequest(request) &&
    typeof rules.onCapacityFull === 'boolean' &&
    typeof rules.everyHalfHour === 'boolean'
  );
}

function isLootCodeEntry(value: unknown): value is LootCodeEntry {
  const { itemId, autoLoot, destination } = Object(value) as Partial<LootCodeEntry>;

  return (
    isIndex(itemId) &&
    typeof autoLoot === 'boolean' &&
    (destination === null || DISPATCH_DESTINATIONS.includes(destination as DispatchDestination))
  );
}

function isLootImportRequest(
  request: unknown,
): request is { slotId: string; entries: LootCodeEntry[]; listedCount: number } {
  const { entries, listedCount } = Object(request) as {
    entries?: unknown;
    listedCount?: unknown;
  };

  return (
    isSlotRequest(request) &&
    isIndex(listedCount) &&
    Array.isArray(entries) &&
    entries.length > 0 &&
    entries.length <= MAX_LOOT_CODE_ENTRIES &&
    entries.every(isLootCodeEntry)
  );
}

export function createLootHandlers(loot: LootService): InvokeHandlers<LootChannel> {
  return {
    'game-views:dispatch-mark': {
      isValidRequest: isDispatchMarkRequest,
      handle: ({ slotId, itemId, destination }) => {
        return loot.click(slotId, { type: 'mark', itemId, destination });
      },
    },
    'game-views:loot-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => loot.viewOf(slotId),
    },
    'game-views:loot-take': {
      isValidRequest: isLootTakeRequest,
      handle: ({ slotId, itemIds, isTaken }) => {
        return loot.click(slotId, { type: 'take', itemIds, isTaken });
      },
    },
    'game-views:loot-mark-all': {
      isValidRequest: isMarkAllRequest,
      handle: ({ slotId, itemIds, destination, listedCount }) => {
        return loot.click(slotId, { type: 'mark-all', itemIds, destination, listedCount });
      },
    },
    'game-views:loot-import': {
      isValidRequest: isLootImportRequest,
      handle: ({ slotId, entries, listedCount }) => {
        return loot.click(slotId, { type: 'import', entries, listedCount });
      },
    },
    'game-views:dispatch-loot': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        loot.dispatch(slotId);

        return undefined;
      },
    },
    'game-views:dispatch-skip': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        loot.skipHuntSell(slotId);

        return undefined;
      },
    },
    'game-views:dispatch-rules': {
      isValidRequest: isSellRulesRequest,
      handle: ({ slotId, rules }) => {
        loot.setSellRules(slotId, rules);

        return undefined;
      },
    },
  };
}
