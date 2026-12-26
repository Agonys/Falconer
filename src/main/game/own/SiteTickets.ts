import type { CallApi, SiteAccess, SiteResponse } from '@main/game/createSiteAccess';
import { NeedsSiteError } from '@main/game/NeedsSiteError';
import {
  canPageDoBetter,
  isNetworkError,
  isSiteCheckAnswer,
  isTicketBusy,
} from '@main/game/ticketAnswers';
import { Logger } from '@main/logging/Logger';
import { removeUrlParameters } from '@main/logging/removeUrlParameters';
import type { SlotSiteAccess } from './SlotSiteAccess';

/** How long a connect waits for the slot's page to be opened again by the window. */
const SITE_WAIT_MS = 5_000;
const SITE_CHECK_MS = 100;
/** A ticket refused while the character's last session is still being saved is asked again. */
const TICKET_BUSY_RETRY_MS = 250;
const TICKET_BUSY_TRIES = 40;

/** The slots' ways to the site, as the game views have them now. */
export type SlotSites = () => Array<{ slotId: string; site: SiteAccess }>;

/** One connect's ask for a ticket. */
export interface TicketRequest {
  slotId: string;
  characterName: string;
  /** Aborted once the connect is cancelled or replaced: nothing more is asked. */
  signal: AbortSignal;
  markStep(step: string): void;
  /** The character is found: its ticket is asked for. */
  onAsking(): void;
  /** No ticket without the page: the window is to open it again. */
  onPageNeeded(): void;
}

export interface SlotTicket {
  ticket: string;
  url: string;
  /** The way that gave it. */
  site: SiteAccess;
  isWithoutPage: boolean;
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

function findListedId(body: unknown, name: string): string | number | null {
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

/**
 * The character's id in the slot's account: from the list the page already loaded, else asked
 * for.
 */
async function findCharacterId(
  site: SiteAccess,
  callApi: CallApi,
  characterName: string,
): Promise<string | number> {
  const wanted = characterName.trim().toLowerCase();
  const known = site.knownCharacters().find(({ name }) => name.toLowerCase() === wanted);
  if (known) return known.id;

  const answer = await callApi('GET', '/api/characters');
  const characterId = findListedId(answer.body, characterName);
  if (characterId !== null) return characterId;
  if (answer.status !== 200) throw new Error(`no character list: ${describeAnswer(answer)}`);
  throw new Error(`${characterName} is not in this account's character list`);
}

/** A ticket, asked again (the same click) while the site still saves the character's last session. */
async function requestTicket(
  callApi: CallApi,
  characterId: string | number,
  { signal }: TicketRequest,
): Promise<SiteResponse> {
  let answer = await callApi('POST', '/api/game-tickets', { characterId });
  for (let tries = 1; tries < TICKET_BUSY_TRIES && isTicketBusy(answer); tries += 1) {
    await new Promise((resolve) => setTimeout(resolve, TICKET_BUSY_RETRY_MS));
    if (signal.aborted) return answer;

    answer = await callApi('POST', '/api/game-tickets', { characterId });
  }

  return answer;
}

/** Finds the character and asks for its ticket; null once cancelled. */
async function askForTicket(
  site: SiteAccess,
  callApi: CallApi,
  request: TicketRequest,
): Promise<SiteResponse | null> {
  const characterId = await findCharacterId(site, callApi, request.characterName);
  request.markStep('character');
  if (request.signal.aborted) return null;

  request.onAsking();

  return requestTicket(callApi, characterId, request);
}

/**
 * The ticket asked for by main, the slot's page staying closed. Null when the page has to be
 * asked after all: the window is told to open it again. A network error is thrown: the page
 * couldn't load either, and would put the character back in regular mode.
 */
async function askWithoutPage(
  closedSite: SiteAccess,
  request: TicketRequest,
): Promise<SiteResponse | null> {
  const { slotId, characterName } = request;
  Logger.info(`own ${characterName}: ${slotId}'s page is closed, asking for a ticket without it`);
  let why: string;
  try {
    const { callApiWithoutPage } = closedSite;
    const answer = await askForTicket(closedSite, callApiWithoutPage, request);
    if (!answer) return null;
    if (hasTicket(answer) || !canPageDoBetter(answer)) return answer;

    why = describeAnswer(answer);
  } catch (error) {
    if (isNetworkError(error)) throw error;
    why = error instanceof Error ? error.message : String(error);
  }
  if (request.signal.aborted) return null;

  Logger.warn(`own ${characterName}: no ticket without the page (${why}), opening it again`);
  request.onPageNeeded();

  return null;
}

/** Throws unless the answer is a ticket. */
function readTicket(answer: SiteResponse): { ticket: string; url: string } {
  if (isSiteCheckAnswer(answer)) {
    throw new NeedsSiteError(`the site asks for its own check (${describeAnswer(answer)})`);
  }

  const ticket = isRecord(answer.body) ? answer.body.ticket : null;
  const url = isRecord(answer.body) ? answer.body.websocketUrl : null;
  if (typeof ticket !== 'string' || typeof url !== 'string') {
    throw new Error(`no ticket: ${describeAnswer(answer)}`);
  }

  return { ticket, url };
}

/**
 * Game tickets from the site, one per connect: through the slot's page, or without it while it is
 * closed. See docs/sessions-and-modes.md, "Asking for a ticket ourselves".
 */
export class SiteTickets implements SlotSiteAccess {
  /** Each slot's page as last asked, open or closed since: what a ticket without it needs. */
  private readonly lastSites = new Map<string, SiteAccess>();

  constructor(private readonly slotSites: SlotSites) {}

  openSite(slotId: string): SiteAccess | undefined {
    return this.slotSites().find((candidate) => candidate.slotId === slotId)?.site;
  }

  lastSite(slotId: string): SiteAccess | undefined {
    return this.lastSites.get(slotId);
  }

  /** The way without the page, while the slot's page is closed (minimal mode closed it). */
  closedSite(slotId: string): SiteAccess | undefined {
    return this.openSite(slotId) ? undefined : this.lastSites.get(slotId);
  }

  /** The next ticket is asked through the slot's page. */
  forget(slotId: string): void {
    this.lastSites.delete(slotId);
  }

  /** The slot's page, once it can be asked: not entering the game, which is cancelled first. */
  async readySite(slotId: string): Promise<SiteAccess> {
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
   * A ticket through `site`, the slot's page unless `isPageClosed`; then without it first, and
   * through the page once opened again if that way has no ticket. Null once cancelled.
   */
  async ask(
    site: SiteAccess,
    isPageClosed: boolean,
    request: TicketRequest,
  ): Promise<SlotTicket | null> {
    const { slotId, characterName, signal, markStep } = request;
    let pageSite = site;
    let answer = isPageClosed
      ? await askWithoutPage(site, request)
      : await askForTicket(site, site.callApi, request);
    const isWithoutPage = isPageClosed && answer !== null;
    if (signal.aborted) return null;
    if (!answer) {
      pageSite = await this.readySite(slotId);
      markStep('page');
      if (signal.aborted) return null;

      answer = await askForTicket(pageSite, pageSite.callApi, request);
    }
    markStep('ticket');
    if (!answer || signal.aborted) return null;

    const { ticket, url } = readTicket(answer);
    const way = isWithoutPage ? 'without its page' : 'through its page';
    Logger.info(`own ${characterName}: ticket from ${slotId} ${way}`, {
      url: removeUrlParameters(url),
    });

    return { ticket, url, site: pageSite, isWithoutPage };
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
}
