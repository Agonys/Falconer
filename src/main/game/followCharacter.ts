import { applySentLootMessage } from '@core/dispatch/applySentLootMessage';
import { createLootClickMessage } from '@core/dispatch/createLootClickMessage';
import type { LootClick } from '@core/dispatch/LootClick';
import { messageProblems } from '@core/messages/MessageProblems';
import { extractProtocol } from '@core/protocol/extractProtocol';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import type { DropSink } from '@main/drops/DropSink';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { Logger } from '@main/logging/Logger';
import type { WebContents } from 'electron';
import type { DevToolsClient } from './attachDevTools';
import {
  type CharacterListener,
  CharacterReporter,
  type DailyRewardListener,
  type HuntReturnListener,
} from './CharacterReporter';
import { LootFeed, type LootFeedEvents } from './dispatch/LootFeed';
import { createHuntFavoritesMessage } from './hunt/createHuntFavoritesMessage';
import { PageTap } from './PageTap';

const SITE_URL = 'https://huntera.com.br';

/** Logged as they come: the hunt's end, and dying. */
const WATCHED_TYPES = /^(hunt-report|hunt-leave-pending|player-died)$/;

/**
 * Tells who is in the game in this page, from the page's own socket: the character when its
 * entry says so, null when it leaves; and its loot choices, which can be changed through it.
 */
export function followCharacter(
  page: WebContents,
  devTools: DevToolsClient,
  name: string,
  onCharacter: CharacterListener,
  onHuntReturn: HuntReturnListener,
  lootEvents: LootFeedEvents,
  drops: DropSink,
  onDailyReward: DailyRewardListener,
): PageLootClicks {
  const loot = new LootFeed(lootEvents);
  let session: GameSession | null = null;
  const reporter = new CharacterReporter(name, onCharacter, onHuntReturn, drops, onDailyReward);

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
      const report = reporter.followSession();
      session = new GameSession(source, (state) => {
        messageProblems.guard('view character', () => report(state));
        messageProblems.guard('view loot', () => loot.follow(state));
      });
    },
    onExit: () => {
      session = null;
      messageProblems.guard('view character', () => reporter.leave());
      messageProblems.guard('view loot', () => loot.end());
    },
    onDecoded: (isSent, message) => {
      if (isSent && message.type === 'leave-hunt') reporter.askedToLeave();
      if (isSent && session && applySentLootMessage(session.snapshot, message)) {
        const { snapshot } = session;
        messageProblems.guard('view loot', () => loot.follow(snapshot));
      }
      MessageRecorder.record(name, isSent ? 'sent' : 'received', message);
    },
  });
  page.on('did-navigate', () => tap.leave('the page navigated'));
  page.once('destroyed', () => loot.end());

  const sendThroughPage = async (message: GameMessage): Promise<boolean> => {
    if (page.isDestroyed()) return false;

    const script = `window.falconerPage?.sendLoot(${JSON.stringify(message)}) === true`;
    const isSent = (await page.executeJavaScript(script)) === true;
    Logger.info(`${name}: ${message.type}${isSent ? '' : ' not sent by the page'}`);

    return isSent;
  };

  return {
    clickLoot: async (click) => {
      const message = session && createLootClickMessage(session.snapshot.dispatch, click);

      return message ? sendThroughPage(message) : false;
    },
    setHuntFavorite: async (huntId, isFavorite) => {
      // Nothing before the game said the list, as on our socket.
      const favorites = session?.snapshot.huntFavorites ?? null;
      if (!createHuntFavoritesMessage(favorites, huntId, isFavorite)) return false;

      return sendThroughPage({ type: 'hunt-favorite', huntId, isFavorite });
    },
  };
}

export interface PageLootClicks {
  /** One message for one click, sent by the game's page. False: not sent. */
  clickLoot(click: LootClick): Promise<boolean>;
  /** The click on a hunt's star. False: not sent. */
  setHuntFavorite(huntId: string, isFavorite: boolean): Promise<boolean>;
}
