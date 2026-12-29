import { BossLeaving } from '@core/connection/BossLeaving';
import { OwnSocket, type OwnSocketClose } from '@core/connection/OwnSocket';
import { messageProblems } from '@core/messages/MessageProblems';
import { extractProtocolCached } from '@core/protocol/extractProtocolCached';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { ProtocolTables } from '@core/protocol/ProtocolTables';
import { GameSession } from '@core/session/GameSession';
import type { DropSink } from '@main/drops/DropSink';
import { CharacterReporter, type HuntReturnListener } from '@main/game/CharacterReporter';
import type { SiteAccess } from '@main/game/createSiteAccess';
import { expeditionFamiliesCatalog } from '@main/game/ExpeditionFamiliesCatalog';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { NeedsSiteError } from '@main/game/NeedsSiteError';
import { redactSecrets } from '@main/game/redactSecrets';
import { Logger } from '@main/logging/Logger';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type {
  OwnConnectionCloser,
  OwnConnectionState,
  OwnConnectionStatus,
} from '@shared/views/OwnConnectionStatus';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import type { SlotMap } from '@shared/views/SlotMap';
import { ConnectionViews, type ConnectionViewsEvents } from './ConnectionViews';
import { createNodeSocket } from './createNodeSocket';
import type { FloorChanges } from './FloorChanges';
import { MapFeed } from './MapFeed';
import { OwnTwitch, type TwitchOwner } from './OwnTwitch';
import type { Playing } from './PlayingSlots';
import type { SiteTickets, SlotTicket } from './SiteTickets';

/** What our sockets tell the window, by slot. */
export interface OwnConnectionEvents extends ConnectionViewsEvents {
  /** The connection's state changed, or a ping came back. */
  onStatus(status: OwnConnectionStatus): void;
  onCharacter(slotId: string, character: InGameCharacter | null): void;
  onHuntReturn(slotId: string, ...line: Parameters<HuntReturnListener>): void;
  /** Our socket was told of a daily reward to claim, for the notification. */
  onDailyRewardOffered(slotId: string, characterName: string): void;
  /** The slot's Twitch player is wanted (its character is in the game in minimal mode), or not. */
  onTwitchWanted(slotId: string, isWanted: boolean): void;
  /** Where our sockets tell their characters' loot. */
  drops?: DropSink;
}

/** What goes on without the player after a logout, as the game's leave dialog offers. */
export interface LogoutChoice {
  keepHunting: boolean;
  keepTraining: boolean;
}

export interface OwnConnectionOptions {
  slotId: string;
  characterName: string;
  /** The ticket is asked for without the slot's page first. */
  isPageClosed: boolean;
  isTwitchClosed: boolean;
  events: OwnConnectionEvents;
  tickets: SiteTickets;
  floorChanges: FloorChanges;
  /** The server closed the socket of a character it moves to another world. */
  onMoved(): void;
}

/** One entry's socket, with what it is opened from. */
interface Entry {
  slotTicket: SlotTicket;
  tables: ProtocolTables;
  markStep(step: string): void;
  steps: Record<string, number>;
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

/**
 * One connect of a slot's character: its status, socket, `GameSession`, views, map and Twitch.
 * What belongs to a connection lives here, and is dropped with it.
 */
export class OwnConnection implements TwitchOwner {
  readonly status: OwnConnectionStatus;
  /**
   * Back to regular mode: the socket stays until the slot's page enters again, and its takeover
   * then is what we asked for.
   */
  isHandedBack = false;
  /** A newer connection has the slot, or its character logged out: nothing more is told. */
  isReplaced = false;
  /** The window was told there is nothing any more. */
  private isEnded = false;
  /** The server said `transfer-begin`: it closes the socket, and we connect again. */
  private isTransferring = false;
  private socket: OwnSocket | null = null;
  /** What the socket was told so far. */
  private session: GameSession | null = null;
  private readonly map: MapFeed;
  /** What the window is told of it, and was last told. */
  private readonly views: ConnectionViews;
  private readonly twitch: OwnTwitch;
  /** Aborted by a disconnect or a newer connection: a connect or reconnect still due stops. */
  private readonly cancellation = new AbortController();
  private readonly events: OwnConnectionEvents;
  private readonly name: string;

  constructor(private readonly options: OwnConnectionOptions) {
    const { slotId, characterName, isPageClosed, isTwitchClosed, events } = options;
    this.events = events;
    this.name = `own ${characterName}`;
    this.status = {
      characterName,
      slotId,
      state: 'finding',
      latencyMs: null,
      pongs: 0,
      detail: null,
      closedBy: null,
      needsSite: false,
      needsPage: !isPageClosed,
      isMinimal: true,
      isWatchingTwitch: false,
      isTwitchClosed,
      since: Date.now(),
    };
    this.map = new MapFeed(
      {
        onTerrain: (terrain) => events.onMapTerrain(slotId, terrain),
        onCreatures: (creatures) => events.onMapCreatures(slotId, creatures),
      },
      options.floorChanges,
    );
    this.views = new ConnectionViews(slotId, characterName, events, this.map);
    this.twitch = new OwnTwitch(this, (isWanted) => events.onTwitchWanted(slotId, isWanted));
  }

  get isCancelled(): boolean {
    return this.cancellation.signal.aborted;
  }

  get currentMap(): SlotMap {
    return this.map.current;
  }

  viewOf<Name extends OwnViewName>(name: Name): OwnViews[Name] | null {
    return this.views.viewOf(name);
  }

  /** Asks for a ticket and opens the socket. `closedSite` while the slot's page is closed. */
  async start(closedSite: SiteAccess | undefined): Promise<void> {
    const { slotId } = this.status;
    const { signal } = this.cancellation;
    Logger.info(`${this.name}: connecting in ${slotId} (minimal mode)`);
    this.setState('finding');

    const startedConnectAt = Date.now();
    const steps: Record<string, number> = {};
    const markStep = (step: string): void => {
      steps[step] = Date.now() - startedConnectAt;
    };

    try {
      const firstSite = closedSite ?? (await this.options.tickets.readySite(slotId));
      markStep('site');
      if (signal.aborted) return;

      // The game's protocol is read while the character and the ticket are asked for: the socket
      // needs all three, and none of them needs another.
      const protocolStartedAt = Date.now();
      const protocolRead = extractProtocolCached(firstSite.fetchText).then((read) => {
        steps.protocolMs = Date.now() - protocolStartedAt;
        return read;
      });
      // Handled at once: a failure before it is awaited must not go unhandled.
      protocolRead.catch(() => undefined);
      const slotTicket = await this.askForTicket(firstSite, closedSite !== undefined, markStep);
      if (!slotTicket || signal.aborted) return;

      const tables = await protocolRead;
      markStep('protocol');
      if (signal.aborted) return;

      Logger.info(`${this.name}: protocol read, client ${tables.clientVersion}`);
      this.enter({ slotTicket, tables, markStep, steps });
    } catch (error) {
      if (signal.aborted) return;
      this.status.detail = error instanceof Error ? error.message : String(error);
      this.status.needsSite = error instanceof NeedsSiteError;
      this.setState('failed');
      Logger.warn(`${this.name}: failed`, this.status.detail);
    }
  }

  private askForTicket(
    site: SiteAccess,
    isPageClosed: boolean,
    markStep: (step: string) => void,
  ): Promise<SlotTicket | null> {
    const { slotId, characterName } = this.status;

    return this.options.tickets.ask(site, isPageClosed, {
      slotId,
      characterName,
      signal: this.cancellation.signal,
      markStep,
      onAsking: () => this.setState('ticket'),
      onPageNeeded: () => {
        this.status.needsPage = true;
        this.setState('finding');
      },
    });
  }

  /** Opens the socket and follows what it says. */
  private enter({ slotTicket, tables, markStep, steps }: Entry): void {
    const { ticket, url, site, isWithoutPage } = slotTicket;
    const { slotId } = this.status;
    const { name, events } = this;
    const userAgent = site.userAgent();

    const reporter = new CharacterReporter(
      name,
      (character) => events.onCharacter(slotId, character),
      (...line) => events.onHuntReturn(slotId, ...line),
      events.drops,
      (rewarded) => events.onDailyRewardOffered(slotId, rewarded),
    );

    const socket = new OwnSocket({
      ticket,
      url,
      tables,
      createSocket: (socketUrl) => createNodeSocket(socketUrl, userAgent),
      onStatus: (state) => {
        if (state === 'closed') return;
        // Back in regular mode meanwhile: the player enters again in the page.
        if (state === 'in-game') this.status.needsPage = this.isHandedBack;
        this.setState(state);
        Logger.info(`${name}: ${state}`);
        markStep(state);
        if (state !== 'in-game') return;

        Logger.info(`${name}: connected, ms since the click`, steps);
        this.twitch.follow();
        this.map.loadStairs(site, name);
      },
      onLatency: (latencyMs) => {
        this.status.latencyMs = latencyMs;
        this.status.pongs += 1;
        if (!this.isEnded) this.tellStatus();

        Logger.debug(`${name}: pong in ${latencyMs} ms`);
      },
      onClose: (close) => this.handleClose(close, isWithoutPage),
      onDecoded: (isSent, message) => {
        // Everything we send, as sent: a secret (the ticket) shows its length only.
        if (isSent) Logger.debug(`${name}: → ${message.type}`, redactSecrets(message));
        if (isSent && message.type === 'leave-hunt') reporter.askedToLeave();
        MessageRecorder.record(name, isSent ? 'sent' : 'received', message);
      },
    });
    // The same handlers as the page's socket: the tile follows the character from ours.
    this.views.followCharacter(reporter);
    this.session = new GameSession(socket, (state) => {
      // A replaced connection's socket is heard until it has closed.
      if (this.isEnded) return;

      this.views.follow(state);
      messageProblems.guard('view expedition families', () => {
        if (state.guild) expeditionFamiliesCatalog.load(site.fetchText);
      });
    });
    this.socket = socket;
    this.twitch.open(socket, name);
    this.listen(socket, reporter);
  }

  /** What the messages say about the connection itself, and the map's. */
  private listen(socket: OwnSocket, reporter: CharacterReporter): void {
    const bossLeaving = new BossLeaving();
    socket.onMessage((message) => {
      if (this.isEnded) return;

      if (message.type === 'hunt-leave-pending') reporter.leavePending();
      if (message.type === 'transfer-begin') this.isTransferring = true;
      // Sent without a click, unless the slot's page is taking the character back.
      const leave = bossLeaving.receive(message);
      if (leave && !this.isHandedBack && socket.sendUnasked(leave))
        Logger.info(`${this.name}: ${leave.type}, the boss is defeated`);
      this.map.receive(message);
    });
  }

  private handleClose(close: OwnSocketClose, isWithoutPage: boolean): void {
    const { code, reason, isTakenOver, isOurs, isSilent } = close;
    // Switched back to regular: the page entering again is the takeover we asked for.
    const closedBy: OwnConnectionCloser = isOurs
      ? 'us'
      : isSilent
        ? 'network'
        : !isTakenOver
          ? 'server'
          : this.isHandedBack
            ? 'game-page'
            : 'elsewhere';
    const detail = `${CLOSE_REASONS[closedBy]} (${code}${reason ? `: ${reason}` : ''})`;
    this.status.detail = detail;
    this.status.closedBy = closedBy;
    if (isWithoutPage && !isOurs && !isSilent && this.status.state !== 'in-game') {
      // The ticket may be why: the next click asks through the page.
      this.options.tickets.forget(this.status.slotId);
      Logger.warn(`${this.name}: closed before the game, the next ticket is through the page`);
    }
    this.twitch.stop();
    this.setState('closed');
    this.twitch.follow();
    const isExpected = closedBy === 'us' || closedBy === 'game-page';
    (isExpected ? Logger.info : Logger.warn)(`${this.name}: ${detail}, ${this.status.pongs} pongs`);
    if (this.isReplaced) return;

    this.end();
    const isOurDoing = isOurs || this.isHandedBack;
    if (this.isTransferring && !isOurDoing && !isTakenOver) this.options.onMoved();
  }

  /**
   * Back to minimal mode before the slot's page entered again: the socket still there is simply
   * kept. False when this connection can't be, and a new one is needed.
   */
  keep(characterName: string): boolean {
    const isSame = this.status.characterName.toLowerCase() === characterName.toLowerCase();
    if (!this.isHandedBack || !isSame || !isOpen(this.status.state)) return false;

    this.isHandedBack = false;
    this.status.isMinimal = true;
    this.status.needsPage = this.status.state !== 'in-game';
    Logger.info(`${this.name}: kept, back to minimal mode`);
    this.twitch.follow();

    return true;
  }

  /**
   * Back to regular mode: the slot's page takes the character back when the player enters
   * there. Until then our socket stays, so the character is never left without one; a
   * connection still on its way is cancelled.
   */
  handBack(): void {
    this.status.needsPage = true;
    this.status.isMinimal = false;
    if (!isOpen(this.status.state)) {
      this.tellStatus();
      return;
    }

    if (!this.socket) {
      this.disconnect('cancelled');
      return;
    }

    this.isHandedBack = true;
    // The page's own Twitch window takes over once the player enters there.
    this.twitch.follow();
    Logger.info(`${this.name}: back to regular mode, kept until the game page enters again`);
  }

  /** Closes our socket. Not a logout: the character stays in the world. */
  disconnect(why: string): void {
    this.cancellation.abort();
    this.views.cancelPending();
    if (this.socket) this.socket.close();
    else if (isOpen(this.status.state)) {
      this.status.detail = why;
      this.status.closedBy = 'us';
      this.setState('closed');
    }
  }

  /**
   * The player's "Log out": one `logout`, as the game's page sends before it leaves, then the
   * socket closes and nothing more is told. False when we aren't in the game.
   */
  logOut(choice: LogoutChoice): boolean {
    if (!this.send({ type: 'logout', ...choice })) return false;

    this.replace();
    return true;
  }

  /** A newer connection took the slot (called once it is in), or the character logged out. */
  replace(): void {
    this.isReplaced = true;
    this.cancellation.abort();
    this.end();
    // Its player closes now: the newer one opens it again once in the game.
    if (this.twitch.isWanted) this.events.onTwitchWanted(this.status.slotId, false);
    this.socket?.close();
  }

  /** Once: timers stop and the window is told there is nothing any more, but its status. */
  private end(): void {
    if (this.isEnded) return;

    this.isEnded = true;
    this.views.end();
  }

  /** As `PlayingSlots.playing`. */
  playing(): Playing | null {
    const state = this.session?.snapshot;
    if (!state || !this.canSend()) return null;

    const { views } = this;

    return {
      state,
      views,
      send: (message) => this.send(message),
      changed: () => views.changed(state),
    };
  }

  private canSend(): boolean {
    return !this.isReplaced && this.status.state === 'in-game' && !this.isHandedBack;
  }

  /** One message for one click. */
  private send(message: GameMessage): boolean {
    // Asked again: some clicks wait for something first.
    if (!this.canSend()) return false;

    const isSent = this.socket?.send(message) === true;
    if (isSent) Logger.info(`${this.name}: ${message.type}`, redactSecrets(message));

    return isSent;
  }

  /** As `InGameSlots.sendWhileInGame`: also while handed back. */
  sendWhileInGame(message: { type: 'cyclopedia-request' }): boolean {
    const isSent = this.status.state === 'in-game' && this.socket?.send(message) === true;
    if (isSent) Logger.info(`${this.name}: ${message.type}`);

    return isSent;
  }

  setTwitchPlaying(isPlaying: boolean): void {
    this.twitch.setPlaying(isPlaying);
  }

  setTwitchClosed(isClosed: boolean): void {
    this.status.isTwitchClosed = isClosed;
    this.twitch.follow();
  }

  tellStatus(): void {
    // A replaced connection closing late says nothing: the slot has a newer one.
    if (!this.isReplaced) this.events.onStatus({ ...this.status });
  }

  private setState(state: OwnConnectionState): void {
    this.status.state = state;
    this.status.since = Date.now();
    if (state !== 'closed') this.status.closedBy = null;
    this.tellStatus();
  }
}
