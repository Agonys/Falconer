import type { MessageHandler } from '@core/messages/defineHandler';
import { actionBarPresets, actionBarUpdate, battleSettingsUpdate } from './actionBar';
import { bestiaryProgress, monsterAppear } from './bestiary';
import { bestiaryUnlock } from './bestiaryUnlock';
import { bossAppear, bossDefeated, bossFight, bossHealth, bossRoomEntered } from './bossFight';
import { bosstiary } from './bosstiary';
import { creatureAppear } from './creatureAppear';
import { creatureOutfit } from './creatureOutfit';
import { cyclopediaCatalog } from './cyclopediaCatalog';
import {
  dailyBossChat,
  dailyBossInvited,
  dailyBossRefused,
  dailyBossRoom,
  dailyBossRooms,
  dailyBossStatus,
} from './dailyBosses';
import { dailyRewardClaimed, dailyRewardOffer } from './dailyReward';
import { accountChestUpdate, depotUpdate } from './depot';
import {
  autoLootUpdate,
  huntQuickSellState,
  huntSellRules,
  lootDestinations,
  quickSellUpdate,
} from './dispatchLoot';
import { ammoRules, inventoryDelta, playerInventory } from './equipment';
import {
  guildChatHistory,
  guildChatMessage,
  guildExpeditions,
  guildInfo,
  guildLog,
  guildMemberStatus,
  guildNotice,
} from './guild';
import { huntCatalog } from './huntCatalog';
import {
  huntEntered,
  huntLeavePending,
  huntPending,
  huntRefused,
  huntTeamInviteCancelled,
  huntTeamInvited,
  partyInvited,
  partyJoined,
  transferOffered,
} from './huntEntry';
import { huntFavorites } from './huntFavorites';
import { huntRoute } from './huntRoute';
import { huntRouteRun } from './huntRouteRun';
import {
  creatureHit,
  creatureRestore,
  creatureSay,
  experienceGain,
  huntAnalyzerSession,
  huntAnalyzerUpdate,
  huntEnd,
  lootDrop,
  projectileMove,
} from './huntTally';
import { imbuementResult, imbuementShrine } from './imbuing';
import { instanceEnter } from './instanceEnter';
import { imbuementMaterials, marketItems } from './itemMaterials';
import { itemRequirements } from './itemRequirements';
import { analyzerValues, itemValues } from './itemValues';
import {
  coins,
  marketBrowseResult,
  marketCatalog,
  marketEnter,
  marketHistory,
  marketOwned,
  marketOwnOffers,
  marketResult,
  shopOffers,
  valuablesOffers,
} from './market';
import { costsCancelled, costsOffered, kickVoteCalled, kickVoteEnded } from './partyProposals';
import { partyUpdate } from './partyUpdate';
import { playerStats } from './playerStats';
import { playerVitals } from './playerVitals';
import { preyResult, preyState } from './preyState';
import { ignoreList, socialRefused, vipList, vipStatus } from './social';
import { systemMessage } from './systemMessage';
import { trainingUpdate } from './training';
import { twitchState } from './twitch';
import { welcome } from './welcome';

/** Every handler a session runs. A new one goes here too. */
export const MESSAGE_HANDLERS: readonly MessageHandler[] = [
  welcome,
  imbuementShrine,
  imbuementResult,
  dailyRewardOffer,
  dailyRewardClaimed,
  trainingUpdate,
  creatureAppear,
  creatureOutfit,
  monsterAppear,
  bosstiary,
  dailyBossStatus,
  dailyBossRooms,
  dailyBossRoom,
  dailyBossChat,
  dailyBossInvited,
  dailyBossRefused,
  playerStats,
  playerVitals,
  preyState,
  preyResult,
  partyUpdate,
  instanceEnter,
  bossRoomEntered,
  bossAppear,
  bossFight,
  bossHealth,
  bossDefeated,
  huntAnalyzerSession,
  huntAnalyzerUpdate,
  huntEnd,
  experienceGain,
  creatureHit,
  creatureRestore,
  creatureSay,
  projectileMove,
  lootDrop,
  bestiaryProgress,
  bestiaryUnlock,
  itemValues,
  analyzerValues,
  playerInventory,
  inventoryDelta,
  depotUpdate,
  accountChestUpdate,
  ammoRules,
  huntCatalog,
  huntRoute,
  huntRouteRun,
  huntFavorites,
  cyclopediaCatalog,
  systemMessage,
  huntTeamInvited,
  huntTeamInviteCancelled,
  huntPending,
  huntLeavePending,
  huntEntered,
  huntRefused,
  partyInvited,
  partyJoined,
  transferOffered,
  costsOffered,
  costsCancelled,
  kickVoteCalled,
  kickVoteEnded,
  guildInfo,
  guildExpeditions,
  guildMemberStatus,
  guildLog,
  guildChatHistory,
  guildChatMessage,
  guildNotice,
  twitchState,
  autoLootUpdate,
  quickSellUpdate,
  huntQuickSellState,
  huntSellRules,
  imbuementMaterials,
  marketItems,
  marketCatalog,
  marketEnter,
  marketOwned,
  marketBrowseResult,
  marketOwnOffers,
  marketHistory,
  marketResult,
  coins,
  shopOffers,
  valuablesOffers,
  itemRequirements,
  lootDestinations,
  vipList,
  vipStatus,
  ignoreList,
  socialRefused,
  actionBarUpdate,
  actionBarPresets,
  battleSettingsUpdate,
];
