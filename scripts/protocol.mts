/**
 * Prints what the live game's client has built in now: its version, mask key and message
 * tables, read with the app's own extractor. A developer tool: the app never imports its output
 * (docs/protocol-at-runtime.md).
 *
 *   pnpm protocol            a summary
 *   pnpm protocol --json     everything, as JSON
 */
import { parseArgs } from 'node:util';
import { extractProtocol } from '../src/core/protocol/extractProtocol.ts';

const SITE_URL = 'https://huntera.com.br';

const { values: options } = parseArgs({
  options: { json: { type: 'boolean', default: false } },
});

const tables = await extractProtocol(async (path) => {
  const response = await fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${path || 'the page'}: HTTP ${response.status}`);

  return response.text();
});

if (options.json) {
  console.log(JSON.stringify(tables, null, 2));
} else {
  const { clientVersion, maskKey, incoming, outgoing } = tables;
  console.log(
    `client ${clientVersion}, mask key ${maskKey}, ${Object.keys(incoming).length} incoming and ${Object.keys(outgoing).length} outgoing messages`,
  );
}
