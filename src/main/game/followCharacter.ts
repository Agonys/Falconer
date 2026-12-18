import { extractProtocol } from '@core/protocol/extractProtocol';
import { GameSession } from '@core/session/GameSession';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { Logger } from '@main/logging/Logger';
import type { WebContents } from 'electron';
import type { DevToolsClient } from './attachDevTools';
import {
  type CharacterListener,
  CharacterReporter,
  type HuntReturnListener,
} from './CharacterReporter';
import { PageTap } from './PageTap';

const SITE_URL = 'https://huntera.com.br';

/** Logged as they come: the hunt's end, and dying. */
const WATCHED_TYPES = /^(hunt-report|hunt-leave-pending|player-died)$/;

/**
 * Tells who is in the game in this page, from the page's own socket: the character when its
 * entry says so, null when it leaves.
 */
export function followCharacter(
  page: WebContents,
  devTools: DevToolsClient,
  name: string,
  onCharacter: CharacterListener,
  onHuntReturn: HuntReturnListener,
): void {
  const reporter = new CharacterReporter(name, onCharacter, onHuntReturn);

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
        if (message.type === 'hunt-leave-pending') reporter.leavePending();
        if (!WATCHED_TYPES.test(message.type)) return;

        const { type, report, ...fields } = message;
        Logger.debug(`${name}: message ${type}`, {
          ...fields,
          ...(report && typeof report === 'object'
            ? { reportKeys: Object.keys(report), reason: (report as { reason?: unknown }).reason }
            : {}),
        });
      });
      return new GameSession(source, reporter.followSession());
    },
    onExit: () => reporter.leave(),
    onDecoded: (isSent, message) => {
      if (isSent && message.type === 'leave-hunt') reporter.askedToLeave();
      MessageRecorder.record(name, isSent ? 'sent' : 'received', message);
    },
  });
  page.on('did-navigate', () => tap.leave('the page navigated'));
}
