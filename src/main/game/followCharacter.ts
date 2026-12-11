import { extractProtocol } from '@core/protocol/extractProtocol';
import { GameSession } from '@core/session/GameSession';
import type { SessionState } from '@core/session/SessionState';
import type { Logger } from '@main/logging/logger';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { WebContents } from 'electron';
import { attachDevTools } from './attachDevTools';
import { PageTap } from './PageTap';

const SITE_URL = 'https://huntera.com.br';

function toCharacter({ player }: SessionState): InGameCharacter | null {
  if (!player.name) return null;

  return { name: player.name, level: player.level, vocation: player.vocation };
}

/**
 * Tells who is in the game in this page, from the page's own socket: the character when its
 * entry says so, null when it leaves.
 */
export function followCharacter(
  page: WebContents,
  name: string,
  logger: Logger,
  onCharacter: (character: InGameCharacter | null) => void,
): void {
  let lastSent = 'null';
  const report = (character: InGameCharacter | null): void => {
    const message = JSON.stringify(character);
    if (message === lastSent) return;

    lastSent = message;
    if (character) logger.info(`${name}: in game as ${character.name}`, character);
    onCharacter(character);
  };

  // Through the page's own partition and network stack, never the HTTP cache.
  const fetchText = async (path: string): Promise<string> => {
    const response = await page.session.fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${path || 'the page'}: HTTP ${response.status}`);

    return response.text();
  };

  const tap = new PageTap({
    name,
    page: attachDevTools(page, name, logger),
    readProtocol: () => extractProtocol(fetchText),
    logger,
    onEntry: (source) => new GameSession(source, (state) => report(toCharacter(state))),
    onExit: () => report(null),
  });
  page.on('did-navigate', () => tap.leave('the page navigated'));
}
