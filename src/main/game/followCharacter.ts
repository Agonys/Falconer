import { extractProtocol } from '@core/protocol/extractProtocol';
import { GameSession } from '@core/session/GameSession';
import type { Logger } from '@main/logging/logger';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { WebContents } from 'electron';
import type { DevToolsClient } from './attachDevTools';
import { PageTap } from './PageTap';
import { toInGameCharacter } from './toInGameCharacter';

const SITE_URL = 'https://huntera.com.br';

const MIN_REPORT_INTERVAL_MS = 250;

/** Entering, leaving and party changes; not every hit point. */
function logChanges(
  name: string,
  logger: Logger,
  before: InGameCharacter | null,
  after: InGameCharacter | null,
): void {
  if (after && before?.name !== after.name) logger.info(`${name}: in game as ${after.name}`);

  const partyBefore = before?.party?.length ?? 0;
  const partyAfter = after?.party?.length ?? 0;
  if (after && partyBefore !== partyAfter) {
    logger.info(
      `${name}: party of ${partyAfter}`,
      after.party?.map((member) => member.name),
    );
  }

  const placeBefore = before?.huntName ?? (before?.isInCity ? 'the city' : null);
  const placeAfter = after?.huntName ?? (after?.isInCity ? 'the city' : null);
  if (after && placeBefore !== placeAfter)
    logger.info(`${name}: now in ${placeAfter ?? 'an unknown place'}`);
}

/**
 * Tells who is in the game in this page, from the page's own socket: the character when its
 * entry says so, null when it leaves.
 */
export function followCharacter(
  page: WebContents,
  devTools: DevToolsClient,
  name: string,
  logger: Logger,
  onCharacter: (character: InGameCharacter | null) => void,
): void {
  let lastSent: InGameCharacter | null = null;
  let lastMessage = 'null';
  let lastSentAt = 0;
  let trailing: NodeJS.Timeout | null = null;
  const send = (character: InGameCharacter | null): void => {
    const message = JSON.stringify(character);
    if (message === lastMessage) return;

    logChanges(name, logger, lastSent, character);
    lastSent = character;
    lastMessage = message;
    lastSentAt = Date.now();
    onCharacter(character);
  };
  // A fight changes the vitals many times a second; the window needs a few. Leaving is at once.
  const report = (character: InGameCharacter | null): void => {
    if (trailing) clearTimeout(trailing);
    trailing = null;
    const wait = lastSentAt + MIN_REPORT_INTERVAL_MS - Date.now();
    if (!character || wait <= 0) {
      send(character);
      return;
    }

    trailing = setTimeout(() => send(character), wait);
  };

  // Through the page's own partition and network stack, never the HTTP cache.
  const fetchText = async (path: string): Promise<string> => {
    const response = await page.session.fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${path || 'the page'}: HTTP ${response.status}`);

    return response.text();
  };

  const tap = new PageTap({
    name,
    page: devTools,
    readProtocol: () => extractProtocol(fetchText),
    logger,
    onEntry: (source) => new GameSession(source, (state) => report(toInGameCharacter(state))),
    onExit: () => report(null),
  });
  page.on('did-navigate', () => tap.leave('the page navigated'));
}
