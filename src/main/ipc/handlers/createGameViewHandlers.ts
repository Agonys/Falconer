import type { LootClick } from '@core/dispatch/LootClick';
import type { LootSetups } from '@main/game/LootSetups';
import type { OwnConnections } from '@main/game/OwnConnections';
import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { GameViews } from '@main/views/GameViews';
import { isGameViewPlacements } from '@main/views/isGameViewPlacements';
import type { SlotSummaries } from '@main/views/SlotSummaries';
import { DISPATCH_DESTINATIONS } from '@shared/dispatchLoot/buildDispatchRows';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import { MAX_LOOT_CODE_ENTRIES } from '@shared/lootCode/lootCodeFormat';
import type { BossNoticeAnswer, BossRoomAction } from '@shared/views/DailyBosses';
import type { DispatchDestination, SellRules } from '@shared/views/DispatchLoot';
import { isAccountChestRequest } from './isAccountChestRequest';
import { isActionBarEditRequest } from './isActionBarEditRequest';
import { isActionBarOrderRequest } from './isActionBarOrderRequest';
import { isActionSetRequest } from './isActionSetRequest';
import { isGuildActionRequest } from './isGuildActionRequest';
import {
  isHuntActionRequest,
  isHuntAnswerRequest,
  isHuntFavoriteRequest,
} from './isHuntEntryRequest';
import { isItemClickRequest } from './isItemClickRequest';
import { isSocialActionRequest } from './isSocialActionRequest';

interface GameViewHandlers {
  'game-views:place': InvokeHandler<'game-views:place'>;
  'game-views:focus': InvokeHandler<'game-views:focus'>;
  'game-views:reload': InvokeHandler<'game-views:reload'>;
  'game-views:map': InvokeHandler<'game-views:map'>;
  'game-views:hunts': InvokeHandler<'game-views:hunts'>;
  'game-views:hunt-favorites-view': InvokeHandler<'game-views:hunt-favorites-view'>;
  'game-views:set-hunt-favorite': InvokeHandler<'game-views:set-hunt-favorite'>;
  'game-views:cyclopedia': InvokeHandler<'game-views:cyclopedia'>;
  'game-views:character-sheet-view': InvokeHandler<'game-views:character-sheet-view'>;
  'game-views:hunt-entry-view': InvokeHandler<'game-views:hunt-entry-view'>;
  'game-views:hunt-action': InvokeHandler<'game-views:hunt-action'>;
  'game-views:hunt-entry-answer': InvokeHandler<'game-views:hunt-entry-answer'>;
  'game-views:daily-reward-view': InvokeHandler<'game-views:daily-reward-view'>;
  'game-views:claim-daily-reward': InvokeHandler<'game-views:claim-daily-reward'>;
  'game-views:prey-view': InvokeHandler<'game-views:prey-view'>;
  'game-views:prey-pick': InvokeHandler<'game-views:prey-pick'>;
  'game-views:prey-reroll': InvokeHandler<'game-views:prey-reroll'>;
  'game-views:bosstiary-open': InvokeHandler<'game-views:bosstiary-open'>;
  'game-views:boss-notice-answer': InvokeHandler<'game-views:boss-notice-answer'>;
  'game-views:daily-bosses-open': InvokeHandler<'game-views:daily-bosses-open'>;
  'game-views:boss-room-create': InvokeHandler<'game-views:boss-room-create'>;
  'game-views:boss-room-join': InvokeHandler<'game-views:boss-room-join'>;
  'game-views:boss-room-leave': InvokeHandler<'game-views:boss-room-leave'>;
  'game-views:boss-room-action': InvokeHandler<'game-views:boss-room-action'>;
  'game-views:bestiary-unlock': InvokeHandler<'game-views:bestiary-unlock'>;
  'game-views:boss-default': InvokeHandler<'game-views:boss-default'>;
  'game-views:action-bar-view': InvokeHandler<'game-views:action-bar-view'>;
  'game-views:action-catalog': InvokeHandler<'game-views:action-catalog'>;
  'game-views:action-bar-edit': InvokeHandler<'game-views:action-bar-edit'>;
  'game-views:action-bar-order': InvokeHandler<'game-views:action-bar-order'>;
  'game-views:action-set': InvokeHandler<'game-views:action-set'>;
  'game-views:social-view': InvokeHandler<'game-views:social-view'>;
  'game-views:social-action': InvokeHandler<'game-views:social-action'>;
  'game-views:guild-view': InvokeHandler<'game-views:guild-view'>;
  'game-views:guild-action': InvokeHandler<'game-views:guild-action'>;
  'game-views:referrals': InvokeHandler<'game-views:referrals'>;
  'game-views:dispatch-mark': InvokeHandler<'game-views:dispatch-mark'>;
  'game-views:item-click': InvokeHandler<'game-views:item-click'>;
  'game-views:leave-training': InvokeHandler<'game-views:leave-training'>;
  'game-views:depot-open': InvokeHandler<'game-views:depot-open'>;
  'game-views:depot-close': InvokeHandler<'game-views:depot-close'>;
  'game-views:depot-sort': InvokeHandler<'game-views:depot-sort'>;
  'game-views:account-chest': InvokeHandler<'game-views:account-chest'>;
  'game-views:loot-view': InvokeHandler<'game-views:loot-view'>;
  'game-views:loot-take': InvokeHandler<'game-views:loot-take'>;
  'game-views:loot-mark-all': InvokeHandler<'game-views:loot-mark-all'>;
  'game-views:loot-import': InvokeHandler<'game-views:loot-import'>;
  'game-views:dispatch-loot': InvokeHandler<'game-views:dispatch-loot'>;
  'game-views:dispatch-skip': InvokeHandler<'game-views:dispatch-skip'>;
  'game-views:dispatch-rules': InvokeHandler<'game-views:dispatch-rules'>;
  'game-views:own-connect': InvokeHandler<'game-views:own-connect'>;
  'game-views:own-hand-back': InvokeHandler<'game-views:own-hand-back'>;
  'game-views:own-statuses': InvokeHandler<'game-views:own-statuses'>;
  'game-views:replay-slots': InvokeHandler<'game-views:replay-slots'>;
  'game-views:own-twitch': InvokeHandler<'game-views:own-twitch'>;
  'game-views:twitch-open': InvokeHandler<'game-views:twitch-open'>;
  'game-views:twitch-broadcast': InvokeHandler<'game-views:twitch-broadcast'>;
}

const MAX_NAME_LENGTH = 40;

function isBroadcastRequest(request: unknown): request is { slotId: string; isOn: boolean } {
  return (
    isSlotRequest(request) && typeof (Object(request) as { isOn?: unknown }).isOn === 'boolean'
  );
}

function isSlotRequest(request: unknown): request is { slotId: string } {
  return typeof (Object(request) as { slotId?: unknown }).slotId === 'string';
}

function isBossDefaultRequest(
  request: unknown,
): request is { slotId: string; bossId: string; stars: number } {
  const { bossId, stars } = Object(request) as { bossId?: unknown; stars?: unknown };

  return isSlotRequest(request) && typeof bossId === 'string' && Number.isInteger(stars);
}

function isBossRoomCreateRequest(
  request: unknown,
): request is { slotId: string; bossId: string; isPublic: boolean } {
  const { bossId, isPublic } = Object(request) as { bossId?: unknown; isPublic?: unknown };

  return isSlotRequest(request) && typeof bossId === 'string' && typeof isPublic === 'boolean';
}

function isBossRoomJoinRequest(
  request: unknown,
): request is { slotId: string; bossId: string; roomId: string; password?: string } {
  const { bossId, roomId, password } = Object(request) as Record<string, unknown>;

  return (
    isSlotRequest(request) &&
    typeof bossId === 'string' &&
    typeof roomId === 'string' &&
    (password === undefined || typeof password === 'string')
  );
}

function isBossRoomAction(action: unknown): action is BossRoomAction {
  const { type, isPublic, password, stars, name, text, isReady, characterId } = Object(
    action,
  ) as Record<string, unknown>;

  switch (type) {
    case 'privacy':
      return (
        typeof isPublic === 'boolean' && (password === undefined || typeof password === 'string')
      );
    case 'stars':
      return Number.isInteger(stars);
    case 'invite':
      return typeof name === 'string';
    case 'say':
      return typeof text === 'string';
    case 'ready':
      return typeof isReady === 'boolean';
    case 'kick':
      return Number.isInteger(characterId);
    default:
      return type === 'start';
  }
}

function isBossRoomActionRequest(
  request: unknown,
): request is { slotId: string; action: BossRoomAction } {
  return (
    isSlotRequest(request) && isBossRoomAction((Object(request) as { action?: unknown }).action)
  );
}

const BOSS_NOTICE_ANSWERS: Record<BossNoticeAnswer, true> = {
  'join-invite': true,
  'decline-invite': true,
  'start-fight': true,
  'cancel-start': true,
  'dismiss-change': true,
};

function isBossNoticeRequest(
  request: unknown,
): request is { slotId: string; answer: BossNoticeAnswer } {
  const { answer } = Object(request) as { answer?: unknown };

  return (
    isSlotRequest(request) &&
    typeof answer === 'string' &&
    Object.hasOwn(BOSS_NOTICE_ANSWERS, answer)
  );
}

function isClaimRequest(request: unknown): request is { slotId: string; itemId: number } {
  return isSlotRequest(request) && isIndex((Object(request) as { itemId?: unknown }).itemId);
}

function isBestiaryUnlockRequest(
  request: unknown,
): request is { slotId: string; monsterId: string } {
  const { monsterId } = Object(request) as { monsterId?: unknown };

  return isSlotRequest(request) && typeof monsterId === 'string';
}

function isDepotSortRequest(request: unknown): request is { slotId: string; categories: string[] } {
  const categories = (Object(request) as { categories?: unknown }).categories;

  return (
    isSlotRequest(request) &&
    Array.isArray(categories) &&
    categories.every((category) => typeof category === 'string')
  );
}

function isConnectRequest(request: unknown): request is { slotId: string; characterName: string } {
  const name = (Object(request) as { characterName?: unknown }).characterName;

  return (
    isSlotRequest(request) &&
    typeof name === 'string' &&
    name.trim().length > 0 &&
    name.length <= MAX_NAME_LENGTH
  );
}

function isTwitchRequest(request: unknown): request is { slotId: string; isClosed: boolean } {
  return (
    isSlotRequest(request) &&
    typeof (Object(request) as { isClosed?: unknown }).isClosed === 'boolean'
  );
}

function isIndex(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) >= 0;
}

function isPreySlotRequest(request: unknown): request is { slotId: string; slot: number } {
  return isSlotRequest(request) && isIndex((Object(request) as { slot?: unknown }).slot);
}

function isPreyPickRequest(
  request: unknown,
): request is { slotId: string; slot: number; index: number } {
  return isPreySlotRequest(request) && isIndex((Object(request) as { index?: unknown }).index);
}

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

export function createGameViewHandlers(
  gameViews: GameViews,
  ownConnections: OwnConnections,
  lootSetups: LootSetups,
  slotSummaries: SlotSummaries,
): GameViewHandlers {
  // Our socket when the slot's character plays on it, else its game page (regular mode).
  const clickLoot = (slotId: string, click: LootClick): boolean | Promise<boolean> =>
    ownConnections.isPlaying(slotId)
      ? ownConnections.clickLoot(slotId, click)
      : gameViews.clickLoot(slotId, click);

  return {
    'game-views:place': {
      isValidRequest: isGameViewPlacements,
      handle: (placements) => {
        void gameViews.place(placements);

        return undefined;
      },
    },
    'game-views:focus': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        gameViews.focus(slotId);

        return undefined;
      },
    },
    'game-views:reload': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        gameViews.reload(slotId);

        return undefined;
      },
    },
    'game-views:map': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.mapOf(slotId),
    },
    'game-views:hunts': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.huntsOf(slotId),
    },
    'game-views:hunt-favorites-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.huntFavoritesOf(slotId),
    },
    'game-views:set-hunt-favorite': {
      isValidRequest: isHuntFavoriteRequest,
      handle: ({ slotId, huntId, isFavorite }) => {
        return ownConnections.isPlaying(slotId)
          ? ownConnections.setHuntFavorite(slotId, huntId, isFavorite)
          : gameViews.setHuntFavorite(slotId, huntId, isFavorite);
      },
    },
    'game-views:cyclopedia': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.requestCyclopedia(slotId),
    },
    'game-views:character-sheet-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.sheetOf(slotId),
    },
    'game-views:hunt-entry-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.huntEntryOf(slotId),
    },
    'game-views:hunt-action': {
      isValidRequest: isHuntActionRequest,
      handle: ({ slotId, huntId, tier, action }) => {
        ownConnections.actOnHunt(slotId, huntId, tier, action);

        return undefined;
      },
    },
    'game-views:hunt-entry-answer': {
      isValidRequest: isHuntAnswerRequest,
      handle: ({ slotId, answer }) => {
        ownConnections.answerHuntEntry(slotId, answer);

        return undefined;
      },
    },
    'game-views:leave-training': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.leaveTraining(slotId);

        return undefined;
      },
    },
    'game-views:daily-reward-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.dailyRewardOf(slotId),
    },
    'game-views:claim-daily-reward': {
      isValidRequest: isClaimRequest,
      handle: ({ slotId, itemId }) => ownConnections.claimDailyReward(slotId, itemId),
    },
    'game-views:prey-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.preyOf(slotId),
    },
    'game-views:prey-pick': {
      isValidRequest: isPreyPickRequest,
      handle: ({ slotId, slot, index }) => {
        ownConnections.pickPrey(slotId, slot, index);

        return undefined;
      },
    },
    'game-views:prey-reroll': {
      isValidRequest: isPreySlotRequest,
      handle: ({ slotId, slot }) => {
        ownConnections.rerollPreyList(slotId, slot);

        return undefined;
      },
    },
    'game-views:bosstiary-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.openBosstiary(slotId);

        return undefined;
      },
    },
    'game-views:daily-bosses-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.openDailyBosses(slotId);

        return undefined;
      },
    },
    'game-views:boss-notice-answer': {
      isValidRequest: isBossNoticeRequest,
      handle: ({ slotId, answer }) => {
        ownConnections.answerBossNotice(slotId, answer);

        return undefined;
      },
    },
    'game-views:boss-room-create': {
      isValidRequest: isBossRoomCreateRequest,
      handle: ({ slotId, bossId, isPublic }) => {
        ownConnections.createBossRoom(slotId, bossId, isPublic);

        return undefined;
      },
    },
    'game-views:boss-room-join': {
      isValidRequest: isBossRoomJoinRequest,
      handle: ({ slotId, bossId, roomId, password }) => {
        ownConnections.joinBossRoom(slotId, bossId, roomId, password);

        return undefined;
      },
    },
    'game-views:boss-room-leave': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.leaveBossRoom(slotId);

        return undefined;
      },
    },
    'game-views:boss-room-action': {
      isValidRequest: isBossRoomActionRequest,
      handle: ({ slotId, action }) => {
        ownConnections.askBossRoom(slotId, action);

        return undefined;
      },
    },
    'game-views:boss-default': {
      isValidRequest: isBossDefaultRequest,
      handle: ({ slotId, bossId, stars }) => {
        ownConnections.setBossDefault(slotId, bossId, stars);

        return undefined;
      },
    },
    'game-views:bestiary-unlock': {
      isValidRequest: isBestiaryUnlockRequest,
      handle: ({ slotId, monsterId }) => ownConnections.unlockBestiaryStage(slotId, monsterId),
    },
    'game-views:action-bar-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.actionBarOf(slotId),
    },
    'game-views:action-catalog': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.actionCatalogOf(slotId),
    },
    'game-views:action-bar-edit': {
      isValidRequest: isActionBarEditRequest,
      handle: ({ slotId, edit }) => {
        ownConnections.editActionBar(slotId, edit);

        return undefined;
      },
    },
    'game-views:action-bar-order': {
      isValidRequest: isActionBarOrderRequest,
      handle: ({ slotId, order }) => ownConnections.saveActionBarOrder(slotId, order),
    },
    'game-views:action-set': {
      isValidRequest: isActionSetRequest,
      handle: ({ slotId, click }) => {
        ownConnections.clickActionSet(slotId, click);

        return undefined;
      },
    },
    'game-views:social-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.socialOf(slotId),
    },
    'game-views:referrals': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.referralsOf(slotId),
    },
    'game-views:social-action': {
      isValidRequest: isSocialActionRequest,
      handle: ({ slotId, action }) => {
        ownConnections.actOnSocial(slotId, action);

        return undefined;
      },
    },
    'game-views:guild-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => ownConnections.guildOf(slotId),
    },
    'game-views:guild-action': {
      isValidRequest: isGuildActionRequest,
      handle: ({ slotId, action }) => ownConnections.actOnGuild(slotId, action),
    },
    'game-views:dispatch-mark': {
      isValidRequest: isDispatchMarkRequest,
      handle: ({ slotId, itemId, destination }) => {
        return clickLoot(slotId, { type: 'mark', itemId, destination });
      },
    },
    'game-views:loot-view': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => lootSetups.viewOf(slotId),
    },
    'game-views:item-click': {
      isValidRequest: isItemClickRequest,
      handle: ({ slotId, target, action }) => {
        ownConnections.clickItem(slotId, target, action);

        return undefined;
      },
    },
    'game-views:depot-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.openDepot(slotId);

        return undefined;
      },
    },
    'game-views:depot-close': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.closeDepot(slotId);

        return undefined;
      },
    },
    'game-views:depot-sort': {
      isValidRequest: isDepotSortRequest,
      handle: ({ slotId, categories }) => {
        ownConnections.sortDepot(slotId, categories);

        return undefined;
      },
    },
    'game-views:account-chest': {
      isValidRequest: isAccountChestRequest,
      handle: ({ slotId, action }) => {
        ownConnections.clickAccountChest(slotId, action);

        return undefined;
      },
    },
    'game-views:loot-take': {
      isValidRequest: isLootTakeRequest,
      handle: ({ slotId, itemIds, isTaken }) => {
        return clickLoot(slotId, { type: 'take', itemIds, isTaken });
      },
    },
    'game-views:loot-mark-all': {
      isValidRequest: isMarkAllRequest,
      handle: ({ slotId, itemIds, destination, listedCount }) => {
        return clickLoot(slotId, { type: 'mark-all', itemIds, destination, listedCount });
      },
    },
    'game-views:loot-import': {
      isValidRequest: isLootImportRequest,
      handle: ({ slotId, entries, listedCount }) => {
        return clickLoot(slotId, { type: 'import', entries, listedCount });
      },
    },
    'game-views:dispatch-loot': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.dispatchLoot(slotId);

        return undefined;
      },
    },
    'game-views:dispatch-skip': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.skipHuntSell(slotId);

        return undefined;
      },
    },
    'game-views:dispatch-rules': {
      isValidRequest: isSellRulesRequest,
      handle: ({ slotId, rules }) => {
        ownConnections.setSellRules(slotId, rules);

        return undefined;
      },
    },
    'game-views:own-connect': {
      isValidRequest: isConnectRequest,
      handle: ({ slotId, characterName }) => {
        void ownConnections.connect(slotId, characterName);

        return undefined;
      },
    },
    'game-views:own-hand-back': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.handBack(slotId);

        return undefined;
      },
    },
    'game-views:own-twitch': {
      isValidRequest: isTwitchRequest,
      handle: ({ slotId, isClosed }) => {
        ownConnections.setTwitchClosed(slotId, isClosed);

        return undefined;
      },
    },
    'game-views:twitch-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        ownConnections.openTwitch(slotId);

        return undefined;
      },
    },
    'game-views:twitch-broadcast': {
      isValidRequest: isBroadcastRequest,
      handle: ({ slotId, isOn }) => {
        ownConnections.setTwitchBroadcast(slotId, isOn);

        return undefined;
      },
    },
    'game-views:own-statuses': {
      isValidRequest: (request): request is null => request === null,
      handle: () => ownConnections.statuses,
    },
    'game-views:replay-slots': {
      isValidRequest: (request): request is null => request === null,
      handle: () => {
        slotSummaries.replay();

        return undefined;
      },
    },
  };
}
