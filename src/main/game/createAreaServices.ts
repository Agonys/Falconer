import { ActionBarService } from './actionBar/ActionBarService';
import { BattleService } from './battle/BattleService';
import { BestiaryService } from './bestiary/BestiaryService';
import { BossService } from './bosses/BossService';
import { DailyRewardService } from './dailyReward/DailyRewardService';
import { DepotService } from './depot/DepotService';
import { type LootChoices, type LootPages, LootService } from './dispatch/LootService';
import { GuildService } from './guild/GuildService';
import { type HuntPages, HuntService } from './hunt/HuntService';
import { ImbuingService } from './imbuing/ImbuingService';
import { ItemService } from './inventory/ItemService';
import { MarketService } from './market/MarketService';
import type { InGameSlots } from './own/InGameSlots';
import type { PlayingSlots } from './own/PlayingSlots';
import type { SlotCharacters } from './own/SlotCharacters';
import type { SlotSiteAccess } from './own/SlotSiteAccess';
import { PreyService } from './prey/PreyService';
import { SocialService } from './social/SocialService';
import { TwitchService } from './twitch/TwitchService';

/** One service per game area, each the whole of what the window can do there. */
export interface AreaServices {
  actionBar: ActionBarService;
  battle: BattleService;
  bestiary: BestiaryService;
  bosses: BossService;
  dailyReward: DailyRewardService;
  depot: DepotService;
  guild: GuildService;
  hunts: HuntService;
  imbuing: ImbuingService;
  items: ItemService;
  loot: LootService;
  market: MarketService;
  prey: PreyService;
  social: SocialService;
  twitch: TwitchService;
}

export function createAreaServices(
  connections: PlayingSlots & InGameSlots & SlotCharacters & SlotSiteAccess,
  pages: LootPages & HuntPages,
  lootChoices: LootChoices,
): AreaServices {
  return {
    actionBar: new ActionBarService(connections, connections),
    battle: new BattleService(connections),
    bestiary: new BestiaryService(connections),
    bosses: new BossService(connections),
    dailyReward: new DailyRewardService(connections),
    depot: new DepotService(connections),
    guild: new GuildService(connections),
    hunts: new HuntService(connections, pages),
    imbuing: new ImbuingService(connections),
    items: new ItemService(connections),
    loot: new LootService(connections, pages, lootChoices),
    market: new MarketService(connections),
    prey: new PreyService(connections),
    social: new SocialService(connections, connections),
    twitch: new TwitchService(connections),
  };
}
