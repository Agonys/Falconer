import { extractProtocol } from '@core/protocol/extractProtocol';
import { GameSession } from '@core/session/GameSession';
import type { HuntReturn } from '@core/session/SessionState';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { Logger } from '@main/logging/Logger';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { WebContents } from 'electron';
import type { DevToolsClient } from './attachDevTools';
import { PageTap } from './PageTap';
import { toInGameCharacter } from './toInGameCharacter';

const SITE_URL = 'https://huntera.com.br';

const MIN_REPORT_INTERVAL_MS = 250;
/** Logged as they come: the hunt's end, and dying. */
const WATCHED_TYPES = /^(hunt-report|hunt-leave-pending|player-died)$/;

/** Entering, leaving and party changes; not every hit point. */
function logChanges(
  name: string,
  before: InGameCharacter | null,
  after: InGameCharacter | null,
): void {
  if (after && before?.name !== after.name) Logger.info(`${name}: in game as ${after.name}`);

  const partyBefore = before?.party?.length ?? 0;
  const partyAfter = after?.party?.length ?? 0;
  if (after && partyBefore !== partyAfter) {
    Logger.info(
      `${name}: party of ${partyAfter}`,
      after.party?.map((member) => member.name),
    );
  }

  const placeBefore = before?.huntName ?? (before?.isInCity ? 'the city' : null);
  const placeAfter = after?.huntName ?? (after?.isInCity ? 'the city' : null);
  if (after && placeBefore !== placeAfter)
    Logger.info(`${name}: now in ${placeAfter ?? 'an unknown place'}`);
}

/**
 * Tells who is in the game in this page, from the page's own socket: the character when its
 * entry says so, null when it leaves.
 */
export function followCharacter(
  page: WebContents,
  devTools: DevToolsClient,
  name: string,
  onCharacter: (character: InGameCharacter | null) => void,
  /** Each "… heading back to the city" line, with who got it and the hunt they were on. */
  onHuntReturn: (line: HuntReturn, characterName: string, huntName: string | null) => void,
): void {
  let lastSent: InGameCharacter | null = null;
  let lastMessage = 'null';
  let lastSentAt = 0;
  let trailing: NodeJS.Timeout | null = null;
  const send = (character: InGameCharacter | null): void => {
    const message = JSON.stringify(character);
    if (message === lastMessage) return;

    logChanges(name, lastSent, character);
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
    onEntry: (source) => {
      // Prototype: what the game sends around a hunt's end, to see the real shapes and timing.
      source.onMessage((message) => {
        if (!WATCHED_TYPES.test(message.type)) return;

        const { type, report, ...fields } = message;
        Logger.debug(`${name}: message ${type}`, {
          ...fields,
          ...(report && typeof report === 'object'
            ? { reportKeys: Object.keys(report), reason: (report as { reason?: unknown }).reason }
            : {}),
        });
      });
      let lastReturn: HuntReturn | null = null;
      return new GameSession(source, (state) => {
        report(toInGameCharacter(state));
        if (state.huntReturn === lastReturn) return;

        lastReturn = state.huntReturn;
        if (lastReturn && state.player.name) {
          const huntName = state.scenarioId
            ? (state.huntNames[state.scenarioId] ?? state.scenarioId)
            : null;
          Logger.info(`${name}: heading back`, {
            ...lastReturn,
            character: state.player.name,
            huntName,
          });
          onHuntReturn(lastReturn, state.player.name, huntName);
        }
      });
    },
    onExit: () => report(null),
    onDecoded: (isSent, message) =>
      MessageRecorder.record(name, isSent ? 'sent' : 'received', message),
  });
  page.on('did-navigate', () => tap.leave('the page navigated'));
}
