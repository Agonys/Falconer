/**
 * Every game message seen in the recordings (Settings → Dev mode → Record game messages), with
 * the shape of its fields, the server messages that answer each client one, and the messages the
 * live game has that no recording holds yet:
 *
 *   pnpm message-catalog                       logs/messages → docs/protocol/messages.md and .html
 *   pnpm message-catalog --from <folder> …     other recordings (a packaged app's data folder)
 *   pnpm message-catalog --offline             without the live tables: no "not seen yet"
 *
 * The catalog keeps types (scripts/messageShapes.mts) and masked examples
 * (scripts/maskPersonalData.mts). messages.md is committed (read it with `pnpm find-message`, and
 * read the diff for personal data first); messages.html and the recordings in logs/ stay local.
 */
import { createReadStream, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { extractProtocol } from '../src/core/protocol/extractProtocol.ts';
import { countLeaves, formatExample } from './formatExample.mts';
import { collectPlayerNames, createNameMask, maskPersonalData } from './maskPersonalData.mts';
import { addValue, createShape, describeShape, type Shape } from './messageShapes.mts';
import { type CatalogMessage, renderCatalogHtml } from './renderCatalogHtml.mts';

const SITE_URL = 'https://huntera.com.br';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
/** Server messages within this long after a client one, in the same view, count as its replies. */
const REPLY_WINDOW_MS = 1_500;
const MAX_REPLIES = 8;
/** Sent all the time whatever the client asks: never a reply. */
const NOISY = new Set([
  'pong',
  'players-online',
  'creature-move',
  'creature-health',
  'creature-hit',
  'creature-say',
  'creature-turn',
  'world-effect',
  'projectile-move',
  'player-vitals',
  'chat-message',
  'party-update',
  'experience-gain',
]);

type Direction = 'sent' | 'received';

interface Entry {
  direction: Direction;
  type: string;
  shape: Shape;
  views: Set<string>;
  replies: Map<string, number>;
  asked: number;
  /** The one with the most fields, names and written text masked. */
  example: unknown;
  exampleLeaves: number;
}

interface Line {
  t: number;
  view: string;
  dir: Direction;
  message: { type: string } & Record<string, unknown>;
}

const { values: options } = parseArgs({
  options: {
    from: { type: 'string', multiple: true, default: [join(ROOT, 'logs', 'messages')] },
    out: { type: 'string', default: join(ROOT, 'docs', 'protocol', 'messages.md') },
    html: { type: 'string', default: join(ROOT, 'docs', 'protocol', 'messages.html') },
    offline: { type: 'boolean', default: false },
  },
});

const entries = new Map<string, Entry>();
/** Per view, the client messages still waiting for replies. */
const waiting = new Map<string, { type: string; t: number; seen: Set<string> }[]>();
let lineCount = 0;
let skipped = 0;
let firstTime = Infinity;
let lastTime = 0;

function getEntry(direction: Direction, type: string): Entry {
  const key = `${direction} ${type}`;
  let entry = entries.get(key);
  if (!entry) {
    entry = {
      direction,
      type,
      shape: createShape(),
      views: new Set(),
      replies: new Map(),
      asked: 0,
      example: null,
      exampleLeaves: -1,
    };
    entries.set(key, entry);
  }

  return entry;
}

let maskNames = (text: string): string => text;

function addLine({ t, view, dir, message }: Line): void {
  const { type, ...rest } = message;
  const fields = maskPersonalData(type, rest, maskNames) as Record<string, unknown>;
  const entry = getEntry(dir, type);
  addValue(entry.shape, fields);
  const leaves = countLeaves(fields);
  if (leaves > entry.exampleLeaves) {
    entry.example = fields;
    entry.exampleLeaves = leaves;
  }
  entry.views.add(view);
  firstTime = Math.min(firstTime, t);
  lastTime = Math.max(lastTime, t);

  const pending = (waiting.get(view) ?? []).filter((asked) => t - asked.t <= REPLY_WINDOW_MS);
  if (dir === 'sent') {
    entry.asked += 1;
    if (type !== 'ping') pending.push({ type, t, seen: new Set() });
  } else if (!NOISY.has(type)) {
    for (const asked of pending) {
      if (asked.seen.has(type)) continue;

      asked.seen.add(type);
      const sent = getEntry('sent', asked.type);
      sent.replies.set(type, (sent.replies.get(type) ?? 0) + 1);
    }
  }
  waiting.set(view, pending);
}

async function readRecording(file: string, onLine: (line: Line) => void): Promise<number> {
  let bad = 0;
  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  for await (const text of lines) {
    if (!text.trim()) continue;

    try {
      const line = JSON.parse(text) as Line;
      if (typeof line.message?.type !== 'string') throw new Error('no type');
      onLine(line);
    } catch {
      bad += 1;
    }
  }

  return bad;
}

function findRecordings(folders: string[]): string[] {
  return folders.flatMap((folder) =>
    existsSync(folder)
      ? readdirSync(folder)
          .filter((name) => /^messages-.*\.jsonl$/.test(name))
          .sort()
          .map((name) => join(folder, name))
      : [],
  );
}

async function readLiveTables(): Promise<{
  clientVersion: string;
  incoming: string[];
  outgoing: string[];
} | null> {
  if (options.offline) return null;

  try {
    const tables = await extractProtocol(async (path) => {
      const response = await fetch(`${SITE_URL}/${path}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`${path || 'the page'}: HTTP ${response.status}`);

      return response.text();
    });
    return {
      clientVersion: tables.clientVersion,
      incoming: Object.keys(tables.incoming),
      outgoing: Object.keys(tables.outgoing),
    };
  } catch (error) {
    console.warn('live tables not read, the "not seen yet" lists are left out:', error);
    return null;
  }
}

function formatDate(time: number): string {
  return new Date(time).toISOString().slice(0, 16).replace('T', ' ');
}

function describeEntry(entry: Entry): string {
  const seen = entry.shape.seen;
  const views = entry.views.size;
  const lines = [
    `### \`${entry.type}\``,
    '',
    `Seen ${seen}× in ${views} view${views === 1 ? '' : 's'}.`,
    '',
    '```ts',
    describeShape(entry.shape),
    '```',
    '',
    'Example:',
    '',
    '```ts',
    formatExample({ type: entry.type, ...(entry.example as object) }),
    '```',
  ];

  if (entry.direction === 'sent' && entry.replies.size > 0) {
    const replies = [...entry.replies.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_REPLIES)
      .map(([type, count]) => `\`${type}\` (${count}/${entry.asked})`);
    lines.push('', `Answered by: ${replies.join(', ')}.`);
  }

  return lines.join('\n');
}

function describeMissing(title: string, names: string[]): string {
  if (names.length === 0) return `**${title}:** none, every one has been seen.`;

  return `**${title}** (${names.length}): ${names.map((name) => `\`${name}\``).join(', ')}.`;
}

const recordings = findRecordings(options.from);
// First every character name, so the examples can hide them wherever they appear.
const playerNames = new Set<string>();
for (const file of recordings) {
  await readRecording(file, ({ message }) => collectPlayerNames(message, playerNames));
}
maskNames = createNameMask(playerNames);
for (const file of recordings) {
  skipped += await readRecording(file, (line) => {
    addLine(line);
    lineCount += 1;
  });
}

const live = await readLiveTables();
const byDirection = (direction: Direction): Entry[] =>
  [...entries.values()]
    .filter((entry) => entry.direction === direction)
    .sort((a, b) => a.type.localeCompare(b.type));
const received = byDirection('received');
const sent = byDirection('sent');
const seenReceived = new Set(received.map(({ type }) => type));
const seenSent = new Set(sent.map(({ type }) => type));

const summary: string[] = [];
if (live) {
  const missingReceived = live.incoming.filter((name) => !seenReceived.has(name)).sort();
  const missingSent = live.outgoing.filter((name) => !seenSent.has(name)).sort();
  const gone = [
    ...received.filter(({ type }) => !live.incoming.includes(type)),
    ...sent.filter(({ type }) => !live.outgoing.includes(type)),
  ].map(({ direction, type }) => `\`${type}\` (${direction})`);

  summary.push(
    `The live game (client \`${live.clientVersion}\`) has ${live.incoming.length} server and ${live.outgoing.length} client messages: **${live.incoming.length - missingReceived.length} server and ${live.outgoing.length - missingSent.length} client ones seen so far.**`,
    '',
    '## Not seen yet',
    '',
    'Open the screens and do the things that send or bring these, with recording on.',
    '',
    describeMissing('From the server', missingReceived),
    '',
    describeMissing('From the client', missingSent),
  );
  if (gone.length > 0) {
    summary.push(
      '',
      `**No longer in the game's tables** (renamed or removed): ${gone.join(', ')}.`,
    );
  }
} else {
  summary.push(
    `${received.length} server and ${sent.length} client messages seen (live tables not read).`,
  );
}

const document = [
  '# Game messages',
  '',
  `Made by \`pnpm message-catalog\` from ${recordings.length} recording${recordings.length === 1 ? '' : 's'} (${lineCount} messages${lineCount ? `, ${formatDate(firstTime)} to ${formatDate(lastTime)} UTC` : ''}): don't edit by hand. Fields marked \`?\` weren't in every message; \`Record<id, …>\` is an object keyed by numbers. Strings are listed only when few, repeated and identifier-like. Each example is the one seen with the most fields; character names read \`<player>\` and what people wrote \`<text, N chars>\`, and long lists show their first 3. Very frequent messages are thinned out in recordings, so their counts are lower than what was sent.`,
  '',
  ...summary,
  '',
  '## From the server',
  '',
  ...received.flatMap((entry) => [describeEntry(entry), '']),
  '## From the client',
  '',
  ...sent.flatMap((entry) => [describeEntry(entry), '']),
].join('\n');

mkdirSync(dirname(options.out), { recursive: true });
writeFileSync(options.out, document);

/** Server messages: the client messages they came right after, from those messages' replies. */
const answers = new Map<string, CatalogMessage['answers']>();
for (const entry of sent) {
  for (const [type, count] of entry.replies) {
    const list = answers.get(type) ?? [];
    list.push({ type: entry.type, count, of: entry.asked });
    answers.set(type, list);
  }
}
const byCount = (a: { count: number }, b: { count: number }) => b.count - a.count;
const toCatalogMessage = (entry: Entry): CatalogMessage => ({
  type: entry.type,
  direction: entry.direction,
  seen: entry.shape.seen,
  views: entry.views.size,
  schema: describeShape(entry.shape),
  example: formatExample({ type: entry.type, ...(entry.example as object) }),
  repliedBy:
    entry.direction === 'sent'
      ? [...entry.replies.entries()]
          .map(([type, count]) => ({ type, count, of: entry.asked }))
          .sort(byCount)
          .slice(0, MAX_REPLIES)
      : [],
  answers:
    entry.direction === 'received'
      ? (answers.get(entry.type) ?? []).sort(byCount).slice(0, MAX_REPLIES)
      : [],
});
const missingSent = live ? live.outgoing.filter((name) => !seenSent.has(name)).sort() : null;
const missingReceived = live
  ? live.incoming.filter((name) => !seenReceived.has(name)).sort()
  : null;
const html = renderCatalogHtml({
  recordings: recordings.length,
  lineCount,
  period: lineCount ? `${formatDate(firstTime)} to ${formatDate(lastTime)} UTC` : null,
  clientVersion: live?.clientVersion ?? null,
  totals: live ? { received: live.incoming.length, sent: live.outgoing.length } : null,
  missing: missingSent && missingReceived ? { received: missingReceived, sent: missingSent } : null,
  gone: live
    ? [
        ...received.filter(({ type }) => !live.incoming.includes(type)),
        ...sent.filter(({ type }) => !live.outgoing.includes(type)),
      ].map(({ direction, type }) => `${type} (${direction})`)
    : [],
  messages: [...sent, ...received].map(toCatalogMessage),
});
mkdirSync(dirname(options.html), { recursive: true });
writeFileSync(options.html, html);
console.log(
  `${relative(ROOT, options.out)} and ${relative(ROOT, options.html)}: ${received.length} server and ${sent.length} client messages from ${recordings.length} recordings${skipped ? `, ${skipped} lines skipped` : ''}`,
);
