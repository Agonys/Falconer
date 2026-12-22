/**
 * Reads the app's pages through its DevTools port (`FALCONER_DEBUG_PORT`, source builds only):
 * the game views, the window, the overlay. A developer tool for looking at the live game, never
 * part of the app.
 *
 *   pnpm page list                               every page and frame on the port
 *   pnpm page eval '<expression>'                runs it in every game page, prints its JSON value
 *   pnpm page eval --file probe.js               the expression from a file (long probes)
 *   pnpm page eval --match overlay.html '<expr>' pages whose URL contains this instead
 *   pnpm page eval --first '<expr>'              only the first matching page
 *
 * Options: --port (or $FALCONER_DEBUG_PORT; one of them is required, so reaching the user's app is
 * always on purpose), --timeout in ms (default 15000).
 * Promises are awaited, so `(async () => { … })()` works. Read only, in the player's own
 * session: never click, type or call anything that sends a message to the game
 * (docs/guides/running-the-app.md).
 */
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

interface Target {
  type: string;
  title: string;
  url: string;
  webSocketDebuggerUrl?: string;
}

interface EvaluateAnswer {
  result?: { value?: unknown; description?: string };
  exceptionDetails?: { text: string; exception?: { description?: string } };
}

const GAME_URL = 'huntera.com.br';

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    port: { type: 'string', default: process.env.FALCONER_DEBUG_PORT },
    match: { type: 'string', default: GAME_URL },
    file: { type: 'string' },
    first: { type: 'boolean', default: false },
    timeout: { type: 'string', default: '15000' },
  },
});

const [command = 'list', ...rest] = positionals;

if (!options.port) {
  console.error("name the port: --port 9333 (your run:headless copy) or 9301 (the user's app)");
  process.exit(1);
}

async function listTargets(): Promise<Target[]> {
  const response = await fetch(`http://127.0.0.1:${options.port}/json/list`).catch(() => null);
  if (!response?.ok) {
    console.error(
      `nothing on port ${options.port}: start the app with FALCONER_DEBUG_PORT=${options.port}`,
    );
    process.exit(1);
  }

  return (await response.json()) as Target[];
}

function evaluate(target: Target, expression: string): Promise<string> {
  const socketUrl = target.webSocketDebuggerUrl;
  if (!socketUrl) return Promise.resolve('(no debugger: another DevTools client holds it)');

  return new Promise((resolve) => {
    const socket = new WebSocket(socketUrl);
    const timer = setTimeout(() => {
      socket.close();
      resolve(`(no answer in ${options.timeout} ms)`);
    }, Number(options.timeout));

    socket.onopen = () => {
      const params = { expression, awaitPromise: true, returnByValue: true };
      socket.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params }));
    };
    socket.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as { id?: number; result?: EvaluateAnswer };
      if (message.id !== 1) return;

      clearTimeout(timer);
      socket.close();
      const answer = message.result ?? {};
      if (answer.exceptionDetails) {
        const { text, exception } = answer.exceptionDetails;
        resolve(`(threw) ${exception?.description ?? text}`);
        return;
      }

      const value = answer.result?.value;
      resolve(
        value === undefined ? (answer.result?.description ?? 'undefined') : JSON.stringify(value),
      );
    };
    socket.onerror = () => {
      clearTimeout(timer);
      resolve('(could not connect)');
    };
  });
}

const targets = await listTargets();

if (command === 'list') {
  for (const { type, title, url } of targets) {
    console.log(
      `${type.padEnd(8)} ${url.slice(0, 100)}${title ? `  "${title.slice(0, 40)}"` : ''}`,
    );
  }
} else if (command === 'eval') {
  const expression = options.file ? readFileSync(options.file, 'utf8') : rest.join(' ');
  if (!expression.trim()) {
    console.error('give an expression, or --file');
    process.exit(1);
  }

  const matching = targets.filter(
    ({ type, url }) => type === 'page' && url.includes(options.match),
  );
  if (matching.length === 0) console.error(`no page whose URL contains "${options.match}"`);

  for (const target of options.first ? matching.slice(0, 1) : matching) {
    console.log(`${target.url.slice(0, 60)}  ${await evaluate(target, expression)}`);
  }
} else {
  console.error(`unknown command "${command}": list or eval`);
  process.exit(1);
}
