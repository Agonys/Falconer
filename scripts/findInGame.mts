/**
 * Finds the game's script chunks that contain a text, walking them from the site's page, and
 * saves those chunks outside the repo to read: how a window's markup or a class's methods are
 * found. A developer tool; the repo is public, so never copy what it saves into it.
 *
 *   pnpm find-in-game twitch-mini-toggle             saves to $TMPDIR/falconer-game-chunks
 *   pnpm find-in-game --out /some/dir selectTradeTab
 *   pnpm find-in-game --around 400 twitch-window     also prints 400 characters around each hit
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const SITE_URL = 'https://huntera.com.br/';
/** A chunk import in the page or in another chunk: `"./chunk-ABC123.js"`. */
const CHUNK_PATTERN = /["'`](\.{0,2}\/?[\w./-]*chunk-[\w-]+\.js)["'`]/g;
const SCRIPT_PATTERN = /(?:src|href)="([^"]+\.js)"/g;

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string', default: join(tmpdir(), 'falconer-game-chunks') },
    around: { type: 'string', default: '0' },
  },
});

const needle = positionals.join(' ');
if (!needle) {
  console.error('give the text to look for');
  process.exit(1);
}

async function read(url: string): Promise<string> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);

  return response.text();
}

const page = await read(SITE_URL);
const queue = [...page.matchAll(SCRIPT_PATTERN)].map((match) => new URL(match[1], SITE_URL).href);
const seen = new Set<string>();
const around = Number(options.around);
mkdirSync(options.out, { recursive: true });

while (queue.length > 0) {
  const url = queue.shift() as string;
  if (seen.has(url)) continue;

  seen.add(url);
  const text = await read(url);
  for (const match of text.matchAll(CHUNK_PATTERN)) queue.push(new URL(match[1], url).href);

  let index = text.indexOf(needle);
  if (index < 0) continue;

  const name = url.split('/').pop() as string;
  const path = join(options.out, name);
  writeFileSync(path, text);
  console.log(`${name}: saved to ${path}`);
  while (around > 0 && index >= 0) {
    console.log(`  …${text.slice(Math.max(0, index - around), index + needle.length + around)}…`);
    index = text.indexOf(needle, index + needle.length);
  }
}

console.log(`${seen.size} chunks read`);
