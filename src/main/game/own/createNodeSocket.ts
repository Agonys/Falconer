import type { GameSocket } from '@core/connection/OwnSocket';

const SITE_ORIGIN = 'https://huntera.com.br';

type NodeWebSocketConstructor = new (
  url: string,
  options: { headers: Record<string, string> },
) => GameSocket;

/** A socket from Node with the headers the game's page sends with its own. */
export function createNodeSocket(url: string, userAgent: string): GameSocket {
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
