import { getActionId } from '@core/actionBar/getActionId';
import { answerBossNotice, type BossNoticeAnswer } from '@core/bosses/answerBossNotice';
import { type BossRoomAction, createBossRoomMessage } from '@core/bosses/createBossRoomMessage';
import { createBossDefaultMessage } from '@core/bosstiary/createBossDefaultMessage';
import { BossLeaving } from '@core/connection/BossLeaving';
import { type GameSocket, OwnSocket } from '@core/connection/OwnSocket';
import { TwitchWatching } from '@core/connection/TwitchWatching';
import type { AccountChestAction } from '@core/depot/AccountChestAction';
import { createAccountChestMessage } from '@core/depot/createAccountChestMessage';
import { createDepotState } from '@core/depot/DepotState';
import {
  createDepotOpenMessage,
  createDepotSortMessage,
  DEPOT_SORT_COOLDOWN_MS,
} from '@core/depot/depotMessages';
import { applySentLootMessage } from '@core/dispatch/applySentLootMessage';
import { createLootClickMessage } from '@core/dispatch/createLootClickMessage';
import type { SellRules } from '@core/dispatch/DispatchState';
import { createDispatchMessage, createSellRulesMessage } from '@core/dispatch/dispatchMessages';
import type { LootClick } from '@core/dispatch/LootClick';
import type { GuildAction } from '@core/guild/GuildAction';
import { answerHuntEntry } from '@core/hunt/answerHuntEntry';
import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemAction, ItemTarget } from '@core/inventory/ItemClick';
import { readFloorChanges } from '@core/map/readFloorChanges';
import { WorldMap } from '@core/map/WorldMap';
import { messageProblems } from '@core/messages/MessageProblems';
import { extractProtocolCached } from '@core/protocol/extractProtocolCached';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import type { SessionState } from '@core/session/SessionState';
import { createSocialMessage } from '@core/social/createSocialMessage';
import type { SocialAction } from '@core/social/SocialAction';
import { isInTown } from '@core/training/isInTown';
import type { DropSink } from '@main/drops/DropSink';
import { Logger } from '@main/logging/Logger';
import { removeUrlParameters } from '@main/logging/removeUrlParameters';
import { isActionLocked } from '@shared/actionBar/isActionLocked';
import type {
  ActionBarEdit,
  ActionBarOrder,
  ActionBarView,
  ActionCatalog,
  ActionSetClick,
  Cooldowns,
} from '@shared/views/ActionBar';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { CyclopediaAnswer } from '@shared/views/Cyclopedia';
import type { DailyRewardChoice } from '@shared/views/DailyReward';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { GuildView } from '@shared/views/Guild';
import type { HuntAction, HuntEntryAnswer, HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type {
  OwnConnectionCloser,
  OwnConnectionState,
  OwnConnectionStatus,
} from '@shared/views/OwnConnectionStatus';
import type { PreyView } from '@shared/views/Prey';
import type { ReferralsView } from '@shared/views/Referrals';
import type { MapCreature, MapTerrain, SlotMap } from '@shared/views/SlotMap';
import type { SocialView } from '@shared/views/Social';
import { actionCatalogReader } from './ActionCatalogReader';
import { askReferrals } from './askReferrals';
import { CharacterReporter, type HuntReturnListener } from './CharacterReporter';
import { cyclopediaCatalog } from './CyclopediaCatalog';
import { createActionBarMessage } from './createActionBarMessage';
import { createActionSetMessage } from './createActionSetMessage';
import { createBestiaryUnlockMessage } from './createBestiaryUnlockMessage';
import { createDailyRewardClaim } from './createDailyRewardClaim';
import { createHuntActionMessage } from './createHuntActionMessage';
import { createHuntFavoritesMessage } from './createHuntFavoritesMessage';
import { createImportActionBarMessage } from './createImportActionBarMessage';
import type { CallApi, SiteAccess, SiteResponse } from './createSiteAccess';
import { expeditionFamiliesCatalog } from './ExpeditionFamiliesCatalog';
import { GuildFeed } from './GuildFeed';
import { LootFeed, type LootFeedEvents } from './LootFeed';
import { MessageRecorder } from './MessageRecorder';
import { NeedsSiteError } from './NeedsSiteError';
import { redactSecrets } from './redactSecrets';
import { canPageDoBetter, isNetworkError, isSiteCheckAnswer, isTicketBusy } from './ticketAnswers';
import { toActionBarView } from './toActionBarView';
import { toCharacterSheet } from './toCharacterSheet';
import { toHuntEntryView } from './toHuntEntryView';
import { toPartyCard } from './toPartyCard';

const SITE_ORIGIN = 'https://huntera.com.br';
/** How long a connect waits for the slot's page to be opened again by the window. */
const SITE_WAIT_MS = 5_000;
const SITE_CHECK_MS = 100;
/** A ticket refused while the character's last session is still being saved is asked again. */
const TICKET_BUSY_RETRY_MS = 250;
const TICKET_BUSY_TRIES = 40;
/** As the game's page waits before its first ticket after the server closed the socket. */
const TRANSFER_RECONNECT_DELAY_MS = 2_500;
/** Steps take 100–350 ms: the Map screen gets the creatures at most this often. */
const CREATURES_INTERVAL_MS = 40;
/**
 * The Character screen's sheet is built and compared at most this often: doing it for every
 * message of a fight blocks the main process. See docs/minimal-mode.md.
 */
const SHEET_CHECK_INTERVAL_MS = 100;
/** The game's appearances are read this long after the character is in: not while it loads. */
const FLOOR_CHANGES_DELAY_MS = 3_000;

/** The slots' ways to the site, as the game views have them now. */
export type SlotSites = () => Array<{ slotId: string; site: SiteAccess }>;

/** What our sockets tell the window, by slot. */
export interface OwnConnectionEvents {
  /** The connection's state changed, or a ping came back. */
  onStatus(status: OwnConnectionStatus): void;
  onCharacter(slotId: string, character: InGameCharacter | null): void;
  onHuntReturn(slotId: string, ...line: Parameters<HuntReturnListener>): void;
  /** Our socket was told of a daily reward to claim, for the notification. */
  onDailyRewardOffered(slotId: string, characterName: string): void;
  /** The daily reward to pick from; null once claimed, or the socket closed. */
  onDailyReward(slotId: string, choices: DailyRewardChoice[] | null): void;
  /** The slot's Twitch player is wanted (its character is in the game in minimal mode), or not. */
  onTwitchWanted(slotId: string, isWanted: boolean): void;
  /** The Map screen's terrain changed (another instance, or none once closed). */
  onMapTerrain(slotId: string, terrain: MapTerrain | null): void;
  onMapCreatures(slotId: string, creatures: MapCreature[]): void;
  /** Our socket was told the hunt catalog, for the Hunt screen. */
  onHunts(slotId: string, hunts: HuntSummary[]): void;
  /** The character's favourite hunts; null once the socket closed. */
  onHuntFavorites(slotId: string, huntIds: string[] | null): void;
  /** What our socket was told of the prey, for the Prey screen; null once it closed. */
  onPrey(slotId: string, view: PreyView | null): void;
  /** The action bar, for the skill window; null once the socket closed. */
  onActionBar(slotId: string, view: ActionBarView | null): void;
  /** What is cooling down, for the Map's skill dock; null once the socket closed. */
  onCooldowns(slotId: string, cooldowns: Cooldowns | null): void;
  /** Friends, ignored names and the party, for the Social screen; null once the socket closed. */
  onSocial(slotId: string, view: SocialView | null): void;
  /** The guild, for the Guild screen; null once the socket closed. */
  onGuild(slotId: string, view: GuildView | null): void;
  /** The outfit and inventory, for the Character screen; null once the socket closed. */
  onSheet(slotId: string, sheet: CharacterSheet | null): void;
  /** The hunt about to start and its questions; null once the socket closed. */
  onHuntEntry(slotId: string, view: HuntEntryView | null): void;
  /** Where the slot's socket tells its loot choices and hunt catalog. */
  lootEvents(slotId: string): LootFeedEvents;
  /** Where our sockets tell their characters' loot. */
  drops?: DropSink;
}

interface Connection {
  status: OwnConnectionStatus;
  /**
   * Back to regular mode: the socket stays until the slot's page enters again, and its takeover
   * then is what we asked for.
   */
  isHandedBack: boolean;
  /** The server said `transfer-begin`: it closes the socket, and we connect again. */
  isTransferring: boolean;
  socket: OwnSocket | null;
  /** The daily reward not claimed yet, while the socket is open. */
  dailyReward: DailyRewardChoice[] | null;
  /** While the socket is open: where everything is, for the Map screen. */
  map: WorldMap | null;
  /** The hunt catalog our socket was told; kept after it closes. */
  hunts: HuntSummary[] | null;
  /** The character's favourite hunts our socket was told, while it is open. */
  huntFavorites: string[] | null;
  /** The prey and gold our socket was told, while it's open. */
  prey: PreyView | null;
  /** The action bar our socket was told, while it's open. */
  actionBar: ActionBarView | null;
  cooldowns: Cooldowns | null;
  /** Friends and ignored names our socket was told, while it's open. */
  social: SocialView | null;
  /** What it tells of the guild, while the socket is open. */
  guild: GuildFeed;
  /** What tells the window of its character; none before its socket. */
  reporter: CharacterReporter | null;
  /** What the socket was told so far. */
  session: GameSession | null;
  /** What the Character screen shows of it, while the socket is open. */
  sheet: CharacterSheet | null;
  /** The sheet's check still to come; none while nothing was heard since the last one. */
  sheetTimer: NodeJS.Timeout | undefined;
  /** What it tells of the loot choices, while the socket is open. */
  loot: LootFeed;
  /** The hunt about to start and its questions, while the socket is open. */
  huntEntry: HuntEntryView | null;
  /** Bumped by every connect and disconnect: an older attempt still running stops there. */
  attempt: number;
  /** What it tells the game of the slot's Twitch player, while the socket is open. */
  twitch: TwitchWatching | null;
  /** The slot's Twitch player plays (`setTwitchPlaying`). */
  isTwitchPlaying: boolean;
  /** Its player is open: the character is in the game in minimal mode. */
  isTwitchWanted: boolean;
}

/** What a click works with: its character's state, and its one message. */
interface Playing {
  connection: Connection;
  state: SessionState;
  /** False, and nothing sent, once the connection closed or was replaced, or was handed back. */
  send(message: GameMessage): boolean;
}

/** A view that throws is logged by its name, and the others are still told. */
function guardView(name: string, work: () => void): void {
  messageProblems.guard(`view ${name}`, work);
}

function guardViews(views: Array<[name: string, work: () => void]>): void {
  for (const [name, work] of views) guardView(name, work);
}

const CLOSE_REASONS: Record<OwnConnectionCloser, string> = {
  us: 'closed by us',
  'game-page': 'the game page entered again',
  elsewhere: 'taken over by another login',
  server: 'closed by the server',
  network: 'the network stopped answering',
};

/** Not closed or failed: on its way in, or in. */
function isOpen(state: OwnConnectionState): boolean {
  return state !== 'closed' && state !== 'failed';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasTicket({ body }: SiteResponse): boolean {
  return isRecord(body) && typeof body.ticket === 'string';
}

/** What a failed answer says, without anything secret: its error fields, else its keys. */
function describeAnswer({ status, body }: SiteResponse): string {
  if (!isRecord(body)) return `HTTP ${status}`;

  const said = ['error', 'code', 'message', 'reason']
    .map((key) => body[key])
    .filter((value) => typeof value === 'string');
  if (said.length > 0) return `HTTP ${status}: ${said.join(', ')}`;

  return `HTTP ${status} (${Object.keys(body).join(', ') || 'empty'})`;
}

function findCharacterId(body: unknown, name: string): string | number | null {
  const characters = isRecord(body) ? body.characters : null;
  if (!Array.isArray(characters)) return null;

  const wanted = name.trim().toLowerCase();
  const found = characters.find(
    (character) =>
      isRecord(character) &&
      typeof character.name === 'string' &&
      character.name.toLowerCase() === wanted,
  ) as Record<string, unknown> | undefined;
  const id = found?.id;

  return typeof id === 'string' || typeof id === 'number' ? id : null;
}

type NodeWebSocketConstructor = new (
  url: string,
  options: { headers: Record<string, string> },
) => GameSocket;

/** A socket from Node with the headers the game's page sends with its own. */
function createNodeSocket(url: string, userAgent: string): GameSocket {
  // Node's own WebSocket (undici) takes headers; the DOM's typing, seen by the tests, doesn't.
  const NodeWebSocket = WebSocket as unknown as NodeWebSocketConstructor;

  return new NodeWebSocket(url, {
    headers: {
      origin: SITE_ORIGIN,
      'user-agent': userAgent,
      'cache-control': 'no-cache',
      pragma: 'no-cache',
    },
  });
}

/**
 * Minimal mode's sockets, one per slot. Switching a character to minimal asks the site for a
 * ticket from that slot's page (as Play does), then keeps `OwnSocket` in the game:
 * `authenticate`, pings. The slot's game page is taken over, as by any newer login; the
 * character keeps playing. Switching back hands the character to the page: our socket stays
 * until the page enters again (the player's click there), and that takeover is expected.
 * See docs/sessions-and-modes.md.
 */
export class OwnConnections {
  private readonly connections = new Map<string, Connection>();
  /** Slots whose Twitch player the player closed: kept closed across connections, for this run. */
  private readonly closedTwitch = new Set<string>();
  /** Each slot's page as last asked, open or closed since: what a ticket without it needs. */
  private readonly lastSites = new Map<string, SiteAccess>();
  /** The game's floor-change appearances, read once a run (4 MB); asked again after a failure. */
  private floorChanges: Promise<ReadonlySet<number>> | null = null;

  constructor(
    private readonly slotSites: SlotSites,
    private readonly events: OwnConnectionEvents,
  ) {}

  /** The slot's map from our socket in it; empty without one. */
  mapOf(slotId: string): SlotMap {
    const map = this.connections.get(slotId)?.map;

    return { terrain: map?.terrain ?? null, creatures: map?.creatureList ?? [] };
  }

  /** The hunt catalog our socket in the slot was told; null before it came. */
  huntsOf(slotId: string): HuntSummary[] | null {
    return this.connections.get(slotId)?.hunts ?? null;
  }

  /** The favourite hunts our socket in the slot was told; null before they came. */
  huntFavoritesOf(slotId: string): string[] | null {
    return this.connections.get(slotId)?.huntFavorites ?? null;
  }

  /**
   * The player opened a hunt: the Cyclopedia and the prices, or, while the app has no Cyclopedia,
   * one `cyclopedia-request` from the slot's character in the game.
   */
  requestCyclopedia(slotId: string): CyclopediaAnswer {
    const cyclopedia = cyclopediaCatalog.get();
    const { values, requirements } = cyclopediaCatalog;
    if (cyclopedia) return { cyclopedia, values, requirements, isAsked: false };

    const connection = this.connections.get(slotId);
    const isAsked =
      connection?.status.state === 'in-game' &&
      connection.socket?.send({ type: 'cyclopedia-request' }) === true;
    if (isAsked) Logger.info(`own ${connection.status.characterName}: cyclopedia-request`);

    return { cyclopedia: null, values, requirements, isAsked };
  }

  /** The daily reward our socket in the slot was offered; null without one. */
  dailyRewardOf(slotId: string): DailyRewardChoice[] | null {
    return this.connections.get(slotId)?.dailyReward ?? null;
  }

  /** The player's click on "Claim reward": one `claim-daily-reward`; false when nothing went out. */
  claimDailyReward(slotId: string, itemId: number): boolean {
    const playing = this.playing(slotId);
    const offer = playing?.state.dailyReward ?? null;
    const message = createDailyRewardClaim(offer, itemId, Date.now());
    if (!offer || !message || !playing?.send(message)) return false;

    offer.claimSentAt = Date.now();

    return true;
  }

  /** The prey and gold our socket in the slot was told; null without it. */
  preyOf(slotId: string): PreyView | null {
    return this.connections.get(slotId)?.prey ?? null;
  }

  /** The action bar our socket in the slot was told; null without it. */
  actionBarOf(slotId: string): ActionBarView | null {
    return this.connections.get(slotId)?.actionBar ?? null;
  }

  /** The kinds of actions, from the game's scripts; null when they can't be read. */
  async actionCatalogOf(slotId: string): Promise<ActionCatalog | null> {
    const site = this.openSite(slotId) ?? this.lastSites.get(slotId);

    return site ? actionCatalogReader.read(site.fetchText) : null;
  }

  /** The player's click in the skill window: at most one `set-action-slot`. */
  editActionBar(slotId: string, edit: ActionBarEdit): void {
    const bar = this.playing(slotId)?.state.actionBar ?? null;
    const message = createActionBarMessage(bar, edit);
    if (message) this.sendClick(slotId, message);
    else Logger.info(`${slotId}: action slot not sent, the bar isn't as it was clicked`);
  }

  /** The player's click on an action set: at most one message. */
  clickActionSet(slotId: string, click: ActionSetClick): void {
    const state = this.playing(slotId)?.state;
    const message = state
      ? createActionSetMessage(state.actionBar, state.actionBarSets, click)
      : null;
    if (message) this.sendClick(slotId, message);
    else Logger.info(`${slotId}: action set not sent, the sets aren't as they were clicked`);
  }

  /**
   * The player's click on "Save order": at most one `import-action-bar`. Not sent while a rule
   * of the bar isn't known to be usable: the server leaves those out of an imported set.
   */
  async saveActionBarOrder(slotId: string, order: ActionBarOrder): Promise<boolean> {
    // Taken at the click: a connection replaced while the catalog is read gets nothing.
    const playing = this.playing(slotId);
    const catalog = await this.actionCatalogOf(slotId);
    const state = playing?.state;
    const view = playing?.connection.actionBar;
    const isEveryRuleUsable = view?.slots.every((rule) => {
      if (!rule) return true;

      const action = catalog?.actions.find(({ id }) => id === getActionId(rule));

      return action !== undefined && !isActionLocked(action, view.player);
    });
    const message =
      state && isEveryRuleUsable
        ? createImportActionBarMessage(
            state.actionBar,
            state.actionBarSets?.names[state.actionBarSets.active] ?? null,
            state.battleStance,
            order,
          )
        : null;
    if (playing && message) return playing.send(message);

    Logger.info(`${slotId}: action order not sent, the bar can't be saved as it was clicked`);

    return false;
  }

  /** The friends and ignored names our socket in the slot was told; null without it. */
  socialOf(slotId: string): SocialView | null {
    return this.connections.get(slotId)?.social ?? null;
  }

  /** The player's click on the Social screen: at most one message. The server answers it. */
  actOnSocial(slotId: string, action: SocialAction): void {
    const message = createSocialMessage(action);
    if (message) this.sendClick(slotId, message);
  }

  /** The guild our socket in the slot was told; null without it. */
  guildOf(slotId: string): GuildView | null {
    return this.connections.get(slotId)?.guild.view ?? null;
  }

  /** The player's click on the Guild screen: at most one message. The server answers it. */
  actOnGuild(slotId: string, action: GuildAction): boolean {
    const playing = this.playing(slotId);
    const message = playing?.connection.guild.createMessage(playing.state, action);
    if (playing && message) return playing.send(message);

    Logger.info(`${slotId}: ${action.type} not sent, the guild isn't as it was clicked`);

    return false;
  }

  /** The invites of the slot's account, asked of the site: by its page, or without it once closed. */
  async referralsOf(slotId: string): Promise<ReferralsView | null> {
    const connection = this.connections.get(slotId);
    const callApi =
      this.openSite(slotId)?.callApi ?? this.lastSites.get(slotId)?.callApiWithoutPage;
    if (!connection || !callApi) return null;

    return askReferrals(callApi, connection.status.characterName);
  }

  /** The outfit and inventory our socket in the slot was told; null without it. */
  sheetOf(slotId: string): CharacterSheet | null {
    return this.connections.get(slotId)?.sheet ?? null;
  }

  /** The player's click on "Bosstiary": one `bosstiary-request`. */
  openBosstiary(slotId: string): void {
    this.sendClick(slotId, { type: 'bosstiary-request' });
  }

  /** The player's click that opens Adventures' Bosses: one `daily-boss-open`. */
  openDailyBosses(slotId: string): void {
    const playing = this.playing(slotId);
    if (!playing?.send({ type: 'daily-boss-open', bossId: 'all' })) return;

    // As the game's window does: the rooms are counted again from the answer.
    playing.state.dailyBossRooms = {};
  }

  /** The player's click on "Open a room": one `daily-boss-create`. */
  createBossRoom(slotId: string, bossId: string, isPublic: boolean): void {
    this.sendRoomClick(slotId, { type: 'daily-boss-create', bossId, isPublic });
  }

  /** The player's click on a room's "Join": one `daily-boss-join`. */
  joinBossRoom(slotId: string, bossId: string, roomId: string, password?: string): void {
    this.sendRoomClick(slotId, {
      type: 'daily-boss-join',
      roomId,
      bossId,
      ...(password && { password }),
    });
  }

  /** The player's click on "Leave the room": one `daily-boss-leave`. */
  leaveBossRoom(slotId: string): void {
    this.sendClick(slotId, { type: 'daily-boss-leave' });
  }

  /** One click in the room the character is in: at most one message. */
  askBossRoom(slotId: string, action: BossRoomAction): void {
    const state = this.playing(slotId)?.state;
    if (!state) return;

    const { dailyBossRoom: room, dailyBosses } = state;
    const boss = dailyBosses?.bosses.find(({ id }) => id === room?.bossId);
    const message = createBossRoomMessage(room, boss?.stars ?? null, action);
    if (message) this.sendRoomClick(slotId, message);
  }

  /** The player's click on a notice about a boss room: at most one message. */
  answerBossNotice(slotId: string, answer: BossNoticeAnswer): void {
    const playing = this.playing(slotId);
    const answered = playing && answerBossNotice(playing.state, answer);
    if (!playing || !answered) return;
    if (answered.message && !this.sendRoomClick(slotId, answered.message)) return;

    Object.assign(playing.state, answered.notices);
    this.followSheet(playing.connection, playing.state);
  }

  private sendRoomClick(slotId: string, message: GameMessage): boolean {
    const playing = this.playing(slotId);
    if (!playing?.send(message)) return false;

    // As the game does: the last refusal goes as the next room is asked for.
    playing.state.dailyBossRefusal = null;

    return true;
  }

  /** The player's choice in a boss's "Default": one `bosstiary-pattern`; the server answers it. */
  setBossDefault(slotId: string, bossId: string, stars: number): void {
    const bosstiary = this.playing(slotId)?.state.bosstiary ?? null;
    const message = createBossDefaultMessage(bosstiary, bossId, stars);
    if (message) this.sendClick(slotId, message);
  }

  /** The player's click on "Unlock": one `bestiary-unlock`; false when nothing went out. */
  unlockBestiaryStage(slotId: string, monsterId: string): boolean {
    const state = this.playing(slotId)?.state;
    const stats = cyclopediaCatalog.get()?.monsters[monsterId];
    const message = state && createBestiaryUnlockMessage(state, monsterId, stats);

    return message ? this.sendClick(slotId, message) : false;
  }

  /** The player's click on "Select": one `prey-pick`, from the slot's character in the game. */
  pickPrey(slotId: string, slot: number, index: number): void {
    this.sendClick(slotId, { type: 'prey-pick', slot, index });
  }

  /** The player's click on "New list": one `prey-list-reroll`. */
  rerollPreyList(slotId: string, slot: number): void {
    this.sendClick(slotId, { type: 'prey-list-reroll', slot });
  }

  /**
   * The player's click in an item's menu, or a drop: at most one message, none when the item isn't
   * there any more. The server answers with what changed: nothing to keep here.
   */
  clickItem(slotId: string, target: ItemTarget, action: ItemAction): void {
    const state = this.playing(slotId)?.state;
    const inventory = state?.inventory;
    const lootDestination = state?.lootDestinations[this.kindAt(state, target) ?? -1];
    const containers = inventory && { ...inventory, depot: state.depot?.slots ?? undefined };
    const inTown = isInTown(state?.scenarioId ?? null);
    const message =
      containers && createItemMessage(containers, target, action, lootDestination, inTown);
    if (message) this.sendClick(slotId, message);
    else Logger.info(`${slotId}: ${action.type} not sent, the item isn't as it was clicked`);
  }

  /** The player's click on the training panel's "Cancel": one `leave-training`. */
  leaveTraining(slotId: string): void {
    const playing = this.playing(slotId);
    if (playing?.state.training) playing.send({ type: 'leave-training' });
  }

  /** The kind of the depot's item clicked: where hunts put it is where it is withdrawn to. */
  private kindAt(state: SessionState, { place }: ItemTarget): number | undefined {
    if (place.container !== 'depot') return undefined;

    return state.depot?.slots?.[place.index]?.kindId;
  }

  /** The player's click on "Depot": one `depot-open`, in the city alone. */
  openDepot(slotId: string): void {
    const playing = this.playing(slotId);
    if (!playing) return;

    const message = createDepotOpenMessage(playing.state.scenarioId);
    if (!message || !playing.send(message)) return;

    playing.state.depot = createDepotState();
    this.followSheet(playing.connection, playing.state);
  }

  /** The player's click that closes the depot window: one `depot-close`. */
  closeDepot(slotId: string): void {
    const playing = this.playing(slotId);
    if (!playing?.state.depot) return;

    playing.send({ type: 'depot-close' });
    playing.state.depot = null;
    this.followSheet(playing.connection, playing.state);
  }

  /** The player's click on "Apply" under the depot's sort order: one `sort-depot`. */
  sortDepot(slotId: string, categories: string[]): void {
    const playing = this.playing(slotId);
    const depot = playing?.state.depot;
    if (!playing || !depot) return;

    const message = createDepotSortMessage(depot, categories, Date.now());
    if (!message || !playing.send(message)) return;

    playing.state.depot = { ...depot, sortReadyAt: Date.now() + DEPOT_SORT_COOLDOWN_MS };
    this.followSheet(playing.connection, playing.state);
  }

  /** The player's click in the depot's Account chest tab: at most one `account-chest`. */
  clickAccountChest(slotId: string, action: AccountChestAction): void {
    const state = this.playing(slotId)?.state;
    if (!state?.depot) return;

    const containers = state.inventory;
    const message = createAccountChestMessage(state.depot.chest, containers, action);
    if (message) this.sendClick(slotId, message);
    else Logger.info(`${slotId}: ${action.type} not sent, the chest isn't as it was clicked`);
  }

  /** Whether a loot click for the slot goes over our socket, not through its page. */
  isPlaying(slotId: string): boolean {
    const connection = this.connections.get(slotId);

    return connection !== undefined && this.canSend(connection);
  }

  /** The player's click on a loot choice: at most one message. */
  clickLoot(slotId: string, click: LootClick): boolean {
    const playing = this.playing(slotId);
    if (!playing) return false;

    const message = createLootClickMessage(playing.state.dispatch, click);
    if (!message || !playing.send(message)) return false;

    // `set-auto-loot` gets no answer: the next click builds on what was sent.
    if (applySentLootMessage(playing.state, message))
      this.followSheet(playing.connection, playing.state);

    return true;
  }

  /** The player's click on "Dispatch": one message, none while the game wouldn't send it. */
  dispatchLoot(slotId: string): void {
    const dispatch = this.playing(slotId)?.connection.sheet?.dispatch;
    if (!dispatch) return;

    const message = createDispatchMessage(dispatch.reach, dispatch.cooldownEndsAt, Date.now());
    if (message) this.sendClick(slotId, message);
  }

  /** The player's click on "Skip this one": the server's coming sale is off. */
  skipHuntSell(slotId: string): void {
    if (this.playing(slotId)?.connection.sheet?.dispatch.preview)
      this.sendClick(slotId, { type: 'hunt-sell-skip' });
  }

  /** The player's click on a "Sell on its own when…" switch: one `set-hunt-sell-rules`. */
  setSellRules(slotId: string, rules: SellRules): void {
    const playing = this.playing(slotId);
    if (!playing?.send(createSellRulesMessage(rules))) return;

    // The game takes the choice as made; it may not send it back.
    const { connection, state } = playing;
    state.dispatch = { ...state.dispatch, sellRules: { ...rules } };
    this.followSheet(connection, state);
  }

  /** The player's click on a hunt's star: one `set-hunt-favorites`. */
  setHuntFavorite(slotId: string, huntId: string, isFavorite: boolean): boolean {
    const playing = this.playing(slotId);
    if (!playing) return false;

    const { connection, state } = playing;
    const message = createHuntFavoritesMessage(state.huntFavorites, huntId, isFavorite);
    if (!message || !playing.send(message)) return false;

    // The game takes the choice as made and may not send it back: the next click builds on it.
    state.huntFavorites = message.huntIds;
    guardView('hunt favorites', () => this.followHuntFavorites(connection, state));
    this.followLoot(connection, state);

    return true;
  }

  /** The hunt about to start in the slot, as our socket was told; null without it. */
  huntEntryOf(slotId: string): HuntEntryView | null {
    return this.connections.get(slotId)?.huntEntry ?? null;
  }

  /** The player's click on a hunt's button: one `start-hunt`, `change-hunt` or `leave-hunt`. */
  actOnHunt(slotId: string, huntId: string, tier: number, action: HuntAction): void {
    const connection = this.playing(slotId)?.connection;
    const hunt = connection?.hunts?.find(({ id }) => id === huntId);
    if (!connection?.huntEntry || !hunt) return;

    const message = createHuntActionMessage(connection.huntEntry, hunt, tier, action);
    if (message) this.sendClick(slotId, message);
    else
      Logger.info(`${slotId}: ${action} ${huntId} not sent, the character isn't as it was clicked`);
  }

  /** The player's click on a notice about a hunt or a party: at most one message. */
  answerHuntEntry(slotId: string, answer: HuntEntryAnswer): void {
    const playing = this.playing(slotId);
    const answered = playing && answerHuntEntry(playing.state.huntEntry, answer);
    if (!playing || !answered) return;
    if (answered.message && !playing.send(answered.message)) return;

    const { connection, state } = playing;
    state.huntEntry = answered.entry;
    guardView('hunt entry', () => this.followHuntEntry(connection, state));
  }

  /** The player's click: one `twitch-open`, which the game answers with `twitch-state`. */
  openTwitch(slotId: string): void {
    this.sendClick(slotId, { type: 'twitch-open' });
  }

  /** The player's click on the broadcast switch: one `twitch-broadcast`. */
  setTwitchBroadcast(slotId: string, isOn: boolean): void {
    this.sendClick(slotId, { type: 'twitch-broadcast', on: isOn });
  }

  /** One message for one click, from the slot's character in the game. */
  private sendClick(slotId: string, message: GameMessage): boolean {
    return this.playing(slotId)?.send(message) ?? false;
  }

  /**
   * The slot's character in the game in minimal mode, for a click: null otherwise, so a click
   * that comes late changes nothing and tells the window nothing.
   */
  private playing(slotId: string): Playing | null {
    const connection = this.connections.get(slotId);
    const state = connection?.session?.snapshot;
    if (!connection || !state || !this.canSend(connection)) return null;

    return { connection, state, send: (message) => this.send(connection, message) };
  }

  private canSend(connection: Connection): boolean {
    const { slotId, state } = connection.status;
    const isCurrent = this.connections.get(slotId) === connection;

    return isCurrent && state === 'in-game' && !connection.isHandedBack;
  }

  /** One message for one click. */
  private send(connection: Connection, message: GameMessage): boolean {
    // Asked again: some clicks wait for something first.
    if (!this.canSend(connection)) return false;

    const isSent = connection.socket?.send(message) === true;
    if (isSent)
      Logger.info(
        `own ${connection.status.characterName}: ${message.type}`,
        redactSecrets(message),
      );

    return isSent;
  }

  private followDailyReward(connection: Connection, state: SessionState): void {
    const choices = state.dailyReward?.choices ?? null;
    if (choices === connection.dailyReward) return;

    connection.dailyReward = choices;
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection) this.events.onDailyReward(slotId, choices);
  }

  private followPrey(connection: Connection, state: SessionState): void {
    const { prey, gold, preyResult } = state;
    const sent = connection.prey;
    if (sent ? sent.prey === prey && sent.gold === gold && sent.result === preyResult : !prey)
      return;

    connection.prey = { prey, gold, result: preyResult };
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection) this.events.onPrey(slotId, connection.prey);
  }

  private followActionBar(connection: Connection, state: SessionState): void {
    const view = toActionBarView(state, connection.actionBar);
    if (view === connection.actionBar) return;

    connection.actionBar = view;
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection) this.events.onActionBar(slotId, view);
  }

  private followCooldowns(connection: Connection, state: SessionState): void {
    const { cooldowns } = state;
    const isNothingYet = !connection.cooldowns && Object.keys(cooldowns.groups).length === 0;
    if (cooldowns === connection.cooldowns || isNothingYet) return;

    connection.cooldowns = cooldowns;
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection) this.events.onCooldowns(slotId, cooldowns);
  }

  private followSocial(connection: Connection, state: SessionState): void {
    const { friends, ignored, refusal } = state.social;
    const sent = connection.social;
    const party = toPartyCard(state, sent?.party ?? null);
    const isUnchanged = sent
      ? sent.friends === friends &&
        sent.ignored === ignored &&
        sent.refusal === refusal &&
        sent.party === party
      : !friends && !ignored && !party;
    if (isUnchanged) return;

    connection.social = { friends, ignored, refusal, party };
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection)
      this.events.onSocial(slotId, connection.social);
  }

  private followLoot(connection: Connection, state: SessionState): void {
    if (this.connections.get(connection.status.slotId) === connection)
      guardView('loot', () => connection.loot.follow(state));
  }

  /**
   * A server message may have changed the sheet: checked `SHEET_CHECK_INTERVAL_MS` after the first
   * one not checked yet, with everything heard until then.
   */
  private followSheetSoon(connection: Connection, state: SessionState): void {
    connection.sheetTimer ??= setTimeout(
      // A timer of its own: nothing above it would catch what a message's odd shape throws.
      () => messageProblems.guard('sheet check', () => this.followSheet(connection, state)),
      SHEET_CHECK_INTERVAL_MS,
    );
  }

  private cancelSheetCheck(connection: Connection): void {
    clearTimeout(connection.sheetTimer);
    connection.sheetTimer = undefined;
  }

  /** The sheet now: at once after the player's own click, else through `followSheetSoon`. */
  private followSheet(connection: Connection, state: SessionState): void {
    this.cancelSheetCheck(connection);
    this.followLoot(connection, state);
    guardView('sheet', () => {
      const sheet = toCharacterSheet(state, connection.sheet, expeditionFamiliesCatalog.get());
      if (sheet === connection.sheet) return;

      connection.sheet = sheet;
      const { slotId } = connection.status;
      if (this.connections.get(slotId) === connection) this.events.onSheet(slotId, sheet);
    });
  }

  private followHuntFavorites(connection: Connection, state: SessionState): void {
    const { huntFavorites } = state;
    if (huntFavorites === connection.huntFavorites) return;

    connection.huntFavorites = huntFavorites;
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection)
      this.events.onHuntFavorites(slotId, huntFavorites);
  }

  private followHuntEntry(connection: Connection, state: SessionState): void {
    const view = toHuntEntryView(state, connection.huntEntry);
    if (view === connection.huntEntry) return;

    connection.huntEntry = view;
    const { slotId } = connection.status;
    if (this.connections.get(slotId) === connection) this.events.onHuntEntry(slotId, view);
  }

  /** Every slot's connection, as it is now: for a window that loads again. */
  get statuses(): OwnConnectionStatus[] {
    return [...this.connections.values()].map(({ status }) => ({ ...status }));
  }

  /**
   * Minimal mode for the slot's character. Our socket still there from switching back (the page
   * hasn't entered again) is simply kept; anything else connects anew.
   */
  async connect(slotId: string, characterName: string): Promise<void> {
    const wanted = characterName.trim();
    if (!wanted) return;

    const previous = this.connections.get(slotId);
    if (
      previous?.isHandedBack &&
      previous.status.characterName.toLowerCase() === wanted.toLowerCase() &&
      isOpen(previous.status.state)
    ) {
      previous.isHandedBack = false;
      previous.status.isMinimal = true;
      previous.status.needsPage = previous.status.state !== 'in-game';
      Logger.info(`own ${previous.status.characterName}: kept, back to minimal mode`);
      this.followTwitch(previous);
      return;
    }

    // Minimal mode closed the page: the ticket is asked for without it first.
    const closedSite = this.openSite(slotId) ? undefined : this.lastSites.get(slotId);
    const connection: Connection = {
      status: {
        characterName: wanted,
        slotId,
        state: 'finding',
        latencyMs: null,
        pongs: 0,
        detail: null,
        closedBy: null,
        needsSite: false,
        needsPage: !closedSite,
        isMinimal: true,
        isWatchingTwitch: false,
        isTwitchClosed: this.closedTwitch.has(slotId),
        since: Date.now(),
      },
      isHandedBack: false,
      isTransferring: false,
      socket: null,
      map: null,
      hunts: null,
      huntFavorites: null,
      dailyReward: null,
      prey: null,
      actionBar: null,
      cooldowns: null,
      social: null,
      guild: new GuildFeed(wanted, (view) => this.events.onGuild(slotId, view)),
      reporter: null,
      session: null,
      sheet: null,
      sheetTimer: undefined,
      loot: new LootFeed(this.events.lootEvents(slotId)),
      huntEntry: null,
      twitch: null,
      isTwitchPlaying: false,
      isTwitchWanted: false,
      attempt: (previous?.attempt ?? 0) + 1,
    };
    this.connections.set(slotId, connection);
    // The older one's close says nothing: none of it must stand for this connection.
    if (previous) this.clearViews(previous);
    // After the newer one is in: the older one's close says nothing. Its player closes now: the
    // newer one opens it again once in the game.
    if (previous?.isTwitchWanted) this.events.onTwitchWanted(slotId, false);
    previous?.socket?.close();
    const { attempt } = connection;
    const name = `own ${wanted}`;
    const isCurrent = (): boolean => this.connections.get(slotId)?.attempt === attempt;
    Logger.info(`${name}: connecting in ${slotId} (minimal mode)`);
    this.setState(connection, 'finding');

    const startedConnectAt = Date.now();
    const steps: Record<string, number> = {};
    const markStep = (step: string): void => {
      steps[step] = Date.now() - startedConnectAt;
    };

    try {
      let site = closedSite ?? (await this.readySite(slotId));
      markStep('site');
      if (!isCurrent()) return;

      // The game's protocol is read while the character and the ticket are asked for: the socket
      // needs all three, and none of them needs another.
      const protocolStartedAt = Date.now();
      const protocolRead = extractProtocolCached(site.fetchText).then((read) => {
        steps.protocolMs = Date.now() - protocolStartedAt;
        return read;
      });
      // Handled at once: a failure before it is awaited must not go unhandled.
      protocolRead.catch(() => undefined);
      let answer = closedSite
        ? await this.askWithoutPage(connection, closedSite, isCurrent, markStep)
        : await this.askForTicket(connection, site, site.callApi, isCurrent, markStep);
      const isWithoutPage = closedSite !== undefined && answer !== null;
      if (!isCurrent()) return;
      if (!answer) {
        site = await this.readySite(slotId);
        markStep('page');
        if (!isCurrent()) return;

        answer = await this.askForTicket(connection, site, site.callApi, isCurrent, markStep);
      }
      markStep('ticket');
      if (!answer || !isCurrent()) return;
      if (isSiteCheckAnswer(answer)) {
        throw new NeedsSiteError(`the site asks for its own check (${describeAnswer(answer)})`);
      }

      const ticket = isRecord(answer.body) ? answer.body.ticket : null;
      const url = isRecord(answer.body) ? answer.body.websocketUrl : null;

      if (typeof ticket !== 'string' || typeof url !== 'string') {
        throw new Error(`no ticket: ${describeAnswer(answer)}`);
      }
      const way = isWithoutPage ? 'without its page' : 'through its page';
      Logger.info(`${name}: ticket from ${slotId} ${way}`, { url: removeUrlParameters(url) });

      const tables = await protocolRead;
      markStep('protocol');
      if (!isCurrent()) return;

      Logger.info(`${name}: protocol read, client ${tables.clientVersion}`);

      const userAgent = site.userAgent();
      // The stairs and ladders are read later, in the background (`loadFloorChanges`).
      const map = new WorldMap();
      if (!isCurrent()) return;

      let creaturesTimer: NodeJS.Timeout | undefined;
      const sendCreatures = (): void => {
        creaturesTimer = undefined;
        if (connection.map === map) this.events.onMapCreatures(slotId, map.creatureList);
      };

      const reporter = new CharacterReporter(
        name,
        (character) => this.events.onCharacter(slotId, character),
        (...line) => this.events.onHuntReturn(slotId, ...line),
        this.events.drops,
        (rewarded) => this.events.onDailyRewardOffered(slotId, rewarded),
      );

      const socket = new OwnSocket({
        ticket,
        url,
        tables,
        createSocket: (socketUrl) => createNodeSocket(socketUrl, userAgent),
        onStatus: (state) => {
          if (state === 'closed') return;
          // Back in regular mode meanwhile: the player enters again in the page.
          if (state === 'in-game') connection.status.needsPage = connection.isHandedBack;
          this.setState(connection, state);
          Logger.info(`${name}: ${state}`);
          markStep(state);
          if (state === 'in-game') Logger.info(`${name}: connected, ms since the click`, steps);

          if (state === 'in-game') {
            this.followTwitch(connection);
            this.loadFloorChanges(connection, map, site, name);
          }
        },
        onLatency: (latencyMs) => {
          connection.status.latencyMs = latencyMs;
          connection.status.pongs += 1;
          if (this.connections.get(slotId) === connection) {
            this.events.onStatus({ ...connection.status });
          }

          Logger.debug(`${name}: pong in ${latencyMs} ms`);
        },
        onClose: ({ code, reason, isTakenOver, isOurs, isSilent }) => {
          // Switched back to regular: the page entering again is the takeover we asked for.
          const closedBy: OwnConnectionCloser = isOurs
            ? 'us'
            : isSilent
              ? 'network'
              : !isTakenOver
                ? 'server'
                : connection.isHandedBack
                  ? 'game-page'
                  : 'elsewhere';
          const detail = `${CLOSE_REASONS[closedBy]} (${code}${reason ? `: ${reason}` : ''})`;
          connection.status.detail = detail;
          connection.status.closedBy = closedBy;
          if (isWithoutPage && !isOurs && !isSilent && connection.status.state !== 'in-game') {
            // The ticket may be why: the next click asks through the page.
            this.lastSites.delete(slotId);
            Logger.warn(`${name}: closed before the game, the next ticket is through the page`);
          }
          clearTimeout(creaturesTimer);
          this.cancelSheetCheck(connection);
          // Nothing more to tell the game: the socket is gone.
          connection.twitch?.stop();
          connection.status.isWatchingTwitch = false;
          this.setState(connection, 'closed');
          this.followTwitch(connection);
          const isExpected = closedBy === 'us' || closedBy === 'game-page';
          (isExpected ? Logger.info : Logger.warn)(
            `${name}: ${detail}, ${connection.status.pongs} pongs`,
          );
          if (this.connections.get(slotId) !== connection) return;
          this.clearViews(connection);
          const isOurDoing = isOurs || connection.isHandedBack;
          if (connection.isTransferring && !isOurDoing && !isTakenOver)
            this.reconnectAfterTransfer(connection);
        },
        onDecoded: (isSent, message) => {
          // Everything we send, as sent: a secret (the ticket) shows its length only.
          if (isSent) Logger.debug(`${name}: → ${message.type}`, redactSecrets(message));
          if (isSent && message.type === 'leave-hunt') reporter.askedToLeave();
          MessageRecorder.record(name, isSent ? 'sent' : 'received', message);
        },
      });
      // The same handlers as the page's socket: the tile follows the character from ours.
      const report = reporter.followSession();
      connection.session = new GameSession(socket, (state) => {
        // A replaced connection's socket is heard until it has closed.
        if (this.connections.get(slotId) !== connection) return;

        guardViews([
          ['character', () => report(state)],
          ['daily reward', () => this.followDailyReward(connection, state)],
          ['prey', () => this.followPrey(connection, state)],
          ['action bar', () => this.followActionBar(connection, state)],
          ['cooldowns', () => this.followCooldowns(connection, state)],
          ['social', () => this.followSocial(connection, state)],
          ['guild', () => connection.guild.follow(state)],
          [
            'expedition families',
            () => {
              if (state.guild) expeditionFamiliesCatalog.load(site.fetchText);
            },
          ],
          ['loot', () => this.followLoot(connection, state)],
          ['sheet', () => this.followSheetSoon(connection, state)],
          ['hunt entry', () => this.followHuntEntry(connection, state)],
          ['hunt favorites', () => this.followHuntFavorites(connection, state)],
          [
            'hunt catalog',
            () => {
              if (!state.hunts || state.hunts === connection.hunts) return;

              connection.hunts = state.hunts;
              this.events.onHunts(slotId, state.hunts);
            },
          ],
        ]);
      });
      connection.socket = socket;
      connection.reporter = reporter;
      connection.map = map;
      // As the game's own Twitch window: only while the player plays (`TwitchPlayers`).
      connection.twitch = new TwitchWatching((on) => {
        connection.status.isWatchingTwitch = on;
        if (connection.socket?.send({ type: 'twitch-watching', on }))
          Logger.info(`${name}: twitch-watching ${on} (Twitch player ${slotId})`);
      });
      const bossLeaving = new BossLeaving();
      socket.onMessage((message) => {
        if (this.connections.get(slotId) !== connection) return;

        if (message.type === 'hunt-leave-pending') reporter.leavePending();
        if (message.type === 'transfer-begin') connection.isTransferring = true;
        // Sent without a click, unless the slot's page is taking the character back.
        const leave = bossLeaving.receive(message);
        if (leave && !connection.isHandedBack && socket.send(leave))
          Logger.info(`${name}: ${leave.type}, the boss is defeated`);
        const change = map.receive(message);
        if (change === 'terrain') {
          clearTimeout(creaturesTimer);
          this.events.onMapTerrain(slotId, map.terrain);
          sendCreatures();
        } else if (change === 'creatures' && !creaturesTimer) {
          creaturesTimer = setTimeout(
            () => messageProblems.guard('map creatures', sendCreatures),
            CREATURES_INTERVAL_MS,
          );
        }
      });
    } catch (error) {
      if (!isCurrent()) return;
      connection.status.detail = error instanceof Error ? error.message : String(error);
      connection.status.needsSite = error instanceof NeedsSiteError;
      this.setState(connection, 'failed');
      Logger.warn(`${name}: failed`, connection.status.detail);
    }
  }

  /**
   * Forgets what the slot's connection told the window, once its socket closed or a newer one
   * replaces it: everything but the hunt catalog, which is kept. A new view of a connection is
   * cleared here.
   */
  private clearViews(connection: Connection): void {
    const { slotId } = connection.status;
    this.cancelSheetCheck(connection);
    connection.map = null;
    connection.dailyReward = null;
    connection.prey = null;
    connection.actionBar = null;
    connection.cooldowns = null;
    connection.social = null;
    connection.sheet = null;
    connection.huntEntry = null;
    connection.huntFavorites = null;
    guardViews([
      ['character', () => connection.reporter?.leave()],
      ['map terrain', () => this.events.onMapTerrain(slotId, null)],
      ['map creatures', () => this.events.onMapCreatures(slotId, [])],
      ['daily reward', () => this.events.onDailyReward(slotId, null)],
      ['prey', () => this.events.onPrey(slotId, null)],
      ['action bar', () => this.events.onActionBar(slotId, null)],
      ['cooldowns', () => this.events.onCooldowns(slotId, null)],
      ['social', () => this.events.onSocial(slotId, null)],
      ['guild', () => connection.guild.end()],
      ['sheet', () => this.events.onSheet(slotId, null)],
      ['hunt entry', () => this.events.onHuntEntry(slotId, null)],
      ['hunt favorites', () => this.events.onHuntFavorites(slotId, null)],
      ['loot', () => connection.loot.end()],
    ]);
  }

  /**
   * The server closes the socket of a character it moves to another world (`transfer-begin`): one
   * connect, with a new ticket and `authenticate`, as the game's page does. None once the player
   * clicked something else about the slot meanwhile.
   */
  private reconnectAfterTransfer(connection: Connection): void {
    const { slotId, characterName } = connection.status;
    const { attempt } = connection;
    Logger.info(`own ${characterName}: moving to another world, reconnecting`);
    setTimeout(() => {
      const isCurrent = this.connections.get(slotId) === connection;
      if (!isCurrent || connection.attempt !== attempt || !connection.status.isMinimal) return;

      void this.connect(slotId, characterName);
    }, TRANSFER_RECONNECT_DELAY_MS);
  }

  /**
   * Back to regular mode: the slot's page takes the character back when the player enters
   * there. Until then our socket stays, so the character is never left without one; a
   * connection still on its way is cancelled.
   */
  handBack(slotId: string): void {
    const connection = this.connections.get(slotId);
    if (!connection) return;

    connection.status.needsPage = true;
    connection.status.isMinimal = false;
    if (!isOpen(connection.status.state)) {
      this.events.onStatus({ ...connection.status });
      return;
    }

    if (connection.socket) {
      connection.isHandedBack = true;
      // The page's own Twitch window takes over once the player enters there.
      this.followTwitch(connection);
      Logger.info(
        `own ${connection.status.characterName}: back to regular mode, kept until the game page enters again`,
      );
      return;
    }
    this.disconnect(slotId, 'cancelled');
  }

  /** Closes our socket. Not a logout: the character stays in the world. */
  disconnect(slotId: string, why = 'closed'): void {
    const connection = this.connections.get(slotId);
    if (!connection) return;

    connection.attempt += 1;
    this.cancelSheetCheck(connection);
    if (connection.socket) connection.socket.close();
    else if (isOpen(connection.status.state)) {
      connection.status.detail = why;
      connection.status.closedBy = 'us';
      this.setState(connection, 'closed');
    }
  }

  closeAll(): void {
    for (const slotId of this.connections.keys()) this.disconnect(slotId);
  }

  /**
   * The Map screen's stairs and ladders, read once the character is in and things are quiet (a
   * few seconds after), so they never hold up a connect. The first read of a run is the slow one
   * (about 5 s); later connects find it done.
   */
  private loadFloorChanges(
    connection: Connection,
    map: WorldMap,
    site: SiteAccess,
    name: string,
  ): void {
    const delayMs = this.floorChanges ? 0 : FLOOR_CHANGES_DELAY_MS;
    setTimeout(async () => {
      if (connection.map !== map) return;

      const ids = await this.readFloorChanges(site, name);
      if (connection.map !== map) return;

      const { slotId } = connection.status;
      if (map.setFloorChangeIds(ids) === 'terrain' && this.connections.get(slotId) === connection) {
        this.events.onMapTerrain(slotId, map.terrain);
      }
    }, delayMs);
  }

  /** Stairs and ladders for the Map screen; none (and a warning) when they can't be read. */
  private async readFloorChanges(site: SiteAccess, name: string): Promise<ReadonlySet<number>> {
    if (!this.floorChanges) {
      const startedAt = Date.now();
      this.floorChanges = readFloorChanges(site.fetchText, site.fetchBytes).then((ids) => {
        Logger.info(
          `${name}: ${ids.size} floor-change appearances read in ${Date.now() - startedAt} ms`,
        );
        return ids;
      });
    }
    try {
      return await this.floorChanges;
    } catch (error) {
      this.floorChanges = null;
      Logger.warn(`${name}: the game's appearances could not be read, no stairs on the map`, error);
      return new Set();
    }
  }

  private openSite(slotId: string): SiteAccess | undefined {
    return this.slotSites().find((candidate) => candidate.slotId === slotId)?.site;
  }

  /** The slot's page; the window opens it again when a connection says it needs it. */
  private async waitForSite(slotId: string): Promise<SiteAccess | null> {
    for (let waited = 0; waited < SITE_WAIT_MS; waited += SITE_CHECK_MS) {
      const site = this.openSite(slotId);
      if (site) return site;
      await new Promise((resolve) => setTimeout(resolve, SITE_CHECK_MS));
    }

    return this.openSite(slotId) ?? null;
  }

  /**
   * The ticket asked for by main, the slot's page staying closed. Null when the page has to be
   * asked after all: the window is told to open it again. A network error is thrown: the page
   * couldn't load either, and would put the character back in regular mode.
   */
  private async askWithoutPage(
    connection: Connection,
    closedSite: SiteAccess,
    isCurrent: () => boolean,
    markStep: (step: string) => void,
  ): Promise<SiteResponse | null> {
    const { slotId, characterName } = connection.status;
    Logger.info(`own ${characterName}: ${slotId}'s page is closed, asking for a ticket without it`);
    let why: string;
    try {
      const { callApiWithoutPage } = closedSite;
      const answer = await this.askForTicket(
        connection,
        closedSite,
        callApiWithoutPage,
        isCurrent,
        markStep,
      );
      if (!answer) return null;
      if (hasTicket(answer) || !canPageDoBetter(answer)) return answer;

      why = describeAnswer(answer);
    } catch (error) {
      if (isNetworkError(error)) throw error;
      why = error instanceof Error ? error.message : String(error);
    }
    if (!isCurrent()) return null;

    Logger.warn(`own ${characterName}: no ticket without the page (${why}), opening it again`);
    connection.status.needsPage = true;
    this.setState(connection, 'finding');

    return null;
  }

  /** Finds the character and asks for its ticket; null once a newer attempt took over. */
  private async askForTicket(
    connection: Connection,
    site: SiteAccess,
    callApi: CallApi,
    isCurrent: () => boolean,
    markStep: (step: string) => void,
  ): Promise<SiteResponse | null> {
    const { characterName } = connection.status;
    const characterId = await this.findCharacterId(site, callApi, characterName);
    markStep('character');
    if (!isCurrent()) return null;

    this.setState(connection, 'ticket');

    return this.requestTicket(callApi, characterId, isCurrent);
  }

  /** A ticket, asked again (the same click) while the site still saves the character's last session. */
  private async requestTicket(
    callApi: CallApi,
    characterId: string | number,
    isCurrent: () => boolean,
  ): Promise<SiteResponse> {
    let answer = await callApi('POST', '/api/game-tickets', { characterId });
    for (let tries = 1; tries < TICKET_BUSY_TRIES && isTicketBusy(answer); tries += 1) {
      await new Promise((resolve) => setTimeout(resolve, TICKET_BUSY_RETRY_MS));
      if (!isCurrent()) return answer;

      answer = await callApi('POST', '/api/game-tickets', { characterId });
    }

    return answer;
  }

  /** The slot's page, once it can be asked: not entering the game, which is cancelled first. */
  private async readySite(slotId: string): Promise<SiteAccess> {
    const site = await this.waitForSite(slotId);
    if (!site) throw new Error(`${slotId} has no page open`);

    // The page is still entering the game: it asks for its own ticket and reconnects by itself,
    // so ours would race it and one of the two would take the character from the other midway.
    // Its entry is cancelled first: the page goes back to the character list.
    if (site.isEnteringGame()) await site.leaveGame();
    this.lastSites.set(slotId, site);

    return site;
  }

  /**
   * The character's id in the slot's account: from the list the page already loaded, else asked
   * for.
   */
  private async findCharacterId(
    site: SiteAccess,
    callApi: CallApi,
    characterName: string,
  ): Promise<string | number> {
    const wanted = characterName.trim().toLowerCase();
    const known = site.knownCharacters().find(({ name }) => name.toLowerCase() === wanted);
    if (known) return known.id;

    const answer = await callApi('GET', '/api/characters');
    const characterId = findCharacterId(answer.body, characterName);
    if (characterId !== null) return characterId;
    if (answer.status !== 200) throw new Error(`no character list: ${describeAnswer(answer)}`);
    throw new Error(`${characterName} is not in this account's character list`);
  }

  /**
   * The slot's Twitch player plays or stops (`TwitchPlayers`): its character says so, as the game
   * page says it of its own player.
   */
  setTwitchPlaying(slotId: string, isPlaying: boolean): void {
    const connection = this.connections.get(slotId);
    if (!connection || connection.isTwitchPlaying === isPlaying) return;

    connection.isTwitchPlaying = isPlaying;
    this.followTwitch(connection);
  }

  /**
   * The player turned the slot's Twitch player off (closed, its stamina bonus stops) or on again,
   * from the pane's Twitch button or the Character screen.
   */
  setTwitchClosed(slotId: string, isClosed: boolean): void {
    if (this.closedTwitch.has(slotId) === isClosed) return;

    if (isClosed) {
      this.closedTwitch.add(slotId);
    } else {
      this.closedTwitch.delete(slotId);
    }
    Logger.info(`${slotId}: Twitch player turned ${isClosed ? 'off' : 'on'} by the player`);

    const connection = this.connections.get(slotId);
    if (!connection) return;

    connection.status.isTwitchClosed = isClosed;
    this.followTwitch(connection);
  }

  /**
   * Opens the slot's player while its character is in the game in minimal mode, unless the
   * player turned it off, and says `twitch-watching` as that player plays; closes it otherwise.
   */
  private followTwitch(connection: Connection): void {
    const { status, isHandedBack, isTwitchPlaying, twitch, isTwitchWanted } = connection;

    const isWanted = status.state === 'in-game' && !isHandedBack && !status.isTwitchClosed;
    twitch?.setPlaying(isWanted && isTwitchPlaying);

    const isCurrent = this.connections.get(status.slotId) === connection;
    if (isCurrent) this.events.onStatus({ ...status });
    if (isWanted === isTwitchWanted) return;

    connection.isTwitchWanted = isWanted;
    if (!isWanted) connection.isTwitchPlaying = false;
    // A replaced connection closing late leaves the slot's player to the newer one.
    if (isCurrent) this.events.onTwitchWanted(connection.status.slotId, isWanted);
  }

  private setState(connection: Connection, state: OwnConnectionState): void {
    connection.status.state = state;
    connection.status.since = Date.now();
    if (state !== 'closed') connection.status.closedBy = null;
    // A replaced connection closing late says nothing: the slot has a newer one.
    if (this.connections.get(connection.status.slotId) === connection) {
      this.events.onStatus({ ...connection.status });
    }
  }
}
