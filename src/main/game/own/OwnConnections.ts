import type { SiteAccess } from '@main/game/createSiteAccess';
import { Logger } from '@main/logging/Logger';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import type { SlotMap } from '@shared/views/SlotMap';
import { FloorChanges } from './FloorChanges';
import type { InGameSlots } from './InGameSlots';
import { type LogoutChoice, OwnConnection, type OwnConnectionEvents } from './OwnConnection';
import type { Playing, PlayingSlots } from './PlayingSlots';
import { SiteTickets, type SlotSites } from './SiteTickets';
import type { SlotCharacters } from './SlotCharacters';
import type { SlotSiteAccess } from './SlotSiteAccess';

/** As the game's page waits before its first ticket after the server closed the socket. */
const TRANSFER_RECONNECT_DELAY_MS = 2_500;

/**
 * Minimal mode's sockets, one per slot: which `OwnConnection` each has. Switching a character to
 * minimal asks the site for a ticket from that slot's page (as Play does), then keeps `OwnSocket`
 * in the game: `authenticate`, pings. The slot's game page is taken over, as by any newer login;
 * the character keeps playing. Switching back hands the character to the page: our socket stays
 * until the page enters again (the player's click there), and that takeover is expected.
 * See docs/sessions-and-modes.md.
 */
export class OwnConnections implements PlayingSlots, InGameSlots, SlotCharacters, SlotSiteAccess {
  private readonly connections = new Map<string, OwnConnection>();
  /** Slots whose Twitch player the player closed: kept closed across connections, for this run. */
  private readonly closedTwitch = new Set<string>();
  private readonly tickets: SiteTickets;
  private readonly floorChanges = new FloorChanges();

  constructor(
    slotSites: SlotSites,
    private readonly events: OwnConnectionEvents,
  ) {
    this.tickets = new SiteTickets(slotSites);
  }

  /** The slot's map from our socket in it; empty without one. */
  mapOf(slotId: string): SlotMap {
    return this.connections.get(slotId)?.currentMap ?? { terrain: null, creatures: [] };
  }

  viewOf<Name extends OwnViewName>(slotId: string, name: Name): OwnViews[Name] | null {
    return this.connections.get(slotId)?.viewOf(name) ?? null;
  }

  sendWhileInGame(slotId: string, message: { type: 'cyclopedia-request' }): boolean {
    return this.connections.get(slotId)?.sendWhileInGame(message) ?? false;
  }

  playing(slotId: string): Playing | null {
    return this.connections.get(slotId)?.playing() ?? null;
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
    if (previous?.keep(wanted)) return;

    // Minimal mode closed the page: the ticket is asked for without it first.
    const closedSite = this.tickets.closedSite(slotId);
    const connection: OwnConnection = new OwnConnection({
      slotId,
      characterName: wanted,
      isPageClosed: closedSite !== undefined,
      isTwitchClosed: this.closedTwitch.has(slotId),
      events: this.events,
      tickets: this.tickets,
      floorChanges: this.floorChanges,
      onMoved: () => this.reconnectAfterTransfer(connection),
    });
    this.connections.set(slotId, connection);
    // After the newer one is in: the older one's close says nothing.
    previous?.replace();

    await connection.start(closedSite);
  }

  /**
   * The server closes the socket of a character it moves to another world (`transfer-begin`): one
   * connect, with a new ticket and `authenticate`, as the game's page does. None once the player
   * clicked something else about the slot meanwhile.
   */
  private reconnectAfterTransfer(connection: OwnConnection): void {
    const { slotId, characterName } = connection.status;
    Logger.info(`own ${characterName}: moving to another world, reconnecting`);
    setTimeout(() => {
      if (connection.isCancelled || !connection.status.isMinimal) return;

      void this.connect(slotId, characterName);
    }, TRANSFER_RECONNECT_DELAY_MS);
  }

  /**
   * Logs the slot's character out (`OwnConnection.logOut`) and forgets its connection, so a window
   * that loads again doesn't put it back in minimal mode. False when nothing was sent.
   */
  logOut(slotId: string, choice: LogoutChoice): boolean {
    if (!this.connections.get(slotId)?.logOut(choice)) return false;

    this.connections.delete(slotId);
    return true;
  }

  /** Back to regular mode (`OwnConnection.handBack`). */
  handBack(slotId: string): void {
    this.connections.get(slotId)?.handBack();
  }

  /** Closes our socket. Not a logout: the character stays in the world. */
  disconnect(slotId: string, why = 'closed'): void {
    this.connections.get(slotId)?.disconnect(why);
  }

  closeAll(): void {
    for (const slotId of this.connections.keys()) this.disconnect(slotId);
  }

  characterNameOf(slotId: string): string | null {
    return this.connections.get(slotId)?.status.characterName ?? null;
  }

  lastSite(slotId: string): SiteAccess | undefined {
    return this.tickets.lastSite(slotId);
  }

  openSite(slotId: string): SiteAccess | undefined {
    return this.tickets.openSite(slotId);
  }

  /**
   * The slot's Twitch player plays or stops (`TwitchPlayers`): its character says so, as the game
   * page says it of its own player.
   */
  setTwitchPlaying(slotId: string, isPlaying: boolean): void {
    this.connections.get(slotId)?.setTwitchPlaying(isPlaying);
  }

  /**
   * The player turned the slot's Twitch player off (closed, its stamina bonus stops) or on again,
   * from the Character screen's Twitch button or switch.
   */
  setTwitchClosed(slotId: string, isClosed: boolean): void {
    if (this.closedTwitch.has(slotId) === isClosed) return;

    if (isClosed) {
      this.closedTwitch.add(slotId);
    } else {
      this.closedTwitch.delete(slotId);
    }
    Logger.info(`${slotId}: Twitch player turned ${isClosed ? 'off' : 'on'} by the player`);
    this.connections.get(slotId)?.setTwitchClosed(isClosed);
  }
}
