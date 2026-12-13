/**
 * The message catalog as one page to browse, like Swagger: every message with its direction,
 * an example to send or expect, its schema, and what answers it. Self-contained (no network),
 * opened from disk: docs/protocol/messages.html.
 */

export interface CatalogLink {
  type: string;
  count: number;
  of: number;
}

export interface CatalogMessage {
  type: string;
  direction: 'sent' | 'received';
  seen: number;
  views: number;
  schema: string;
  example: string;
  /** Client messages: the server messages that came right after. */
  repliedBy: CatalogLink[];
  /** Server messages: the client messages they came right after. */
  answers: CatalogLink[];
}

export interface CatalogData {
  recordings: number;
  lineCount: number;
  period: string | null;
  clientVersion: string | null;
  totals: { received: number; sent: number } | null;
  missing: { received: string[]; sent: string[] } | null;
  gone: string[];
  messages: CatalogMessage[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function anchor(direction: CatalogMessage['direction'], type: string): string {
  return `${direction}-${type}`;
}

const ARROW = { sent: 'Client → Server', received: 'Server → Client' } as const;
const BADGE = { sent: 'SEND', received: 'RECV' } as const;

function renderLinks(title: string, links: CatalogLink[], direction: CatalogMessage['direction']) {
  if (links.length === 0) return '';

  const items = links
    .map(
      ({ type, count, of }) =>
        `<a class="link ${direction}" href="#${anchor(direction, type)}"><span class="badge ${direction}">${BADGE[direction]}</span>${escapeHtml(type)} <small>${count}/${of}</small></a>`,
    )
    .join('');

  return `<div class="block"><h4>${title}</h4><div class="links">${items}</div></div>`;
}

function renderMessage(message: CatalogMessage): string {
  const { type, direction, seen, views } = message;
  const id = anchor(direction, type);
  const exampleTitle =
    direction === 'sent' ? 'Example message to send' : 'Example message received';

  return `
<details class="message ${direction}" id="${id}" data-type="${escapeHtml(type)}" data-direction="${direction}">
  <summary>
    <span class="badge ${direction}">${BADGE[direction]}</span>
    <code class="type">${escapeHtml(type)}</code>
    <span class="arrow">${ARROW[direction]}</span>
    <span class="meta">${seen}× · ${views} view${views === 1 ? '' : 's'}</span>
  </summary>
  <div class="body">
    <div class="columns">
      <div class="block">
        <h4>${exampleTitle} <button type="button" class="copy" data-copy="${id}-example">Copy</button></h4>
        <pre id="${id}-example">${escapeHtml(message.example)}</pre>
      </div>
      <div class="block">
        <h4>Schema</h4>
        <pre>${escapeHtml(message.schema)}</pre>
      </div>
    </div>
    ${renderLinks('Answered by', message.repliedBy, 'received')}
    ${renderLinks('Comes after', message.answers, 'sent')}
  </div>
</details>`;
}

function renderMissing(missing: CatalogData['missing']): string {
  if (!missing) return '';

  const list = (direction: CatalogMessage['direction'], names: string[]) =>
    names
      .map(
        (name) =>
          `<span class="missing-item" data-type="${escapeHtml(name)}" data-direction="${direction}"><span class="badge ${direction} faded">${BADGE[direction]}</span>${escapeHtml(name)}</span>`,
      )
      .join('');

  return `
<section class="group" data-group="missing">
  <h2>Not seen yet <small>${missing.received.length + missing.sent.length}</small></h2>
  <p class="hint">In the live game's tables, in no recording yet: open the screens and do the things that send or bring these, with Settings → Dev mode → Record game messages on.</p>
  <div class="missing">${list('received', missing.received)}${list('sent', missing.sent)}</div>
</section>`;
}

const STYLE = `
:root { --bg: #16161e; --panel: #1a1b26; --panel-2: #24283b; --line: #3b4261; --ink: #c0caf5; --muted: #737aa2; --send: #9ece6a; --recv: #7aa2f7; --warn: #e0af68; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 14px/1.5 system-ui, sans-serif; }
header { position: sticky; top: 0; z-index: 2; background: var(--panel); border-bottom: 1px solid var(--line); padding: 12px 24px; }
header h1 { margin: 0 0 4px; font-size: 20px; }
header .stats { color: var(--muted); font-size: 13px; }
header .stats b { color: var(--ink); }
.toolbar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
.toolbar input { flex: 1 1 260px; min-width: 200px; padding: 7px 10px; border-radius: 6px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: inherit; }
.toolbar input:focus { outline: 1px solid var(--recv); }
.chip { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--muted); font: inherit; font-size: 13px; cursor: pointer; }
.chip.active { background: var(--panel-2); color: var(--ink); border-color: var(--recv); }
.chip.plain { border-radius: 6px; }
main { max-width: 1200px; margin: 0 auto; padding: 16px 24px 64px; }
.group h2 { font-size: 16px; margin: 24px 0 10px; color: var(--ink); }
.group h2 small, .missing small { color: var(--muted); font-weight: 400; }
.hint { color: var(--muted); margin: -4px 0 10px; font-size: 13px; }
.message { border: 1px solid var(--line); border-left-width: 4px; border-radius: 6px; margin-bottom: 8px; background: var(--panel); }
.message.sent { border-left-color: var(--send); }
.message.received { border-left-color: var(--recv); }
.message[open] { background: var(--panel-2); }
summary { display: flex; align-items: center; gap: 12px; padding: 8px 12px; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
.badge { display: inline-block; min-width: 46px; text-align: center; padding: 2px 6px; border-radius: 4px; font: 700 11px/1.4 ui-monospace, monospace; color: var(--bg); margin-right: 6px; }
.badge.sent { background: var(--send); }
.badge.received { background: var(--recv); }
.badge.faded { opacity: .45; }
.type { font: 600 14px ui-monospace, monospace; }
.arrow { color: var(--muted); font-size: 12px; }
.meta { margin-left: auto; color: var(--muted); font-size: 12px; }
.body { padding: 4px 12px 12px; }
.columns { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 900px) { .columns { grid-template-columns: 1fr; } }
.block h4 { margin: 8px 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); display: flex; align-items: center; gap: 8px; }
pre { margin: 0; padding: 10px 12px; background: var(--bg); border: 1px solid var(--line); border-radius: 6px; overflow: auto; max-height: 480px; font: 12.5px/1.45 ui-monospace, monospace; }
.copy { margin-left: auto; padding: 1px 8px; border-radius: 4px; border: 1px solid var(--line); background: transparent; color: var(--muted); font: 11px system-ui; cursor: pointer; text-transform: none; letter-spacing: 0; }
.copy:hover { color: var(--ink); border-color: var(--recv); }
.links { display: flex; flex-wrap: wrap; gap: 6px; }
.link { display: inline-flex; align-items: center; padding: 3px 8px 3px 3px; border-radius: 5px; border: 1px solid var(--line); color: var(--ink); text-decoration: none; font: 12px ui-monospace, monospace; }
.link:hover { border-color: var(--recv); }
.link small { color: var(--muted); margin-left: 6px; }
.missing { display: flex; flex-wrap: wrap; gap: 6px; }
.missing-item { display: inline-flex; align-items: center; padding: 3px 8px 3px 3px; border: 1px dashed var(--line); border-radius: 5px; color: var(--muted); font: 12px ui-monospace, monospace; }
.gone { color: var(--warn); }
.hidden { display: none !important; }
.empty { color: var(--muted); text-align: center; padding: 32px; }
`;

const SCRIPT = `
const search = document.querySelector('#search');
const chips = document.querySelectorAll('[data-filter]');
let filter = 'all';
function apply() {
  const words = search.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);
  let shown = 0;
  for (const item of document.querySelectorAll('.message, .missing-item')) {
    const isMissing = item.classList.contains('missing-item');
    const direction = item.dataset.direction;
    const text = (item.dataset.type + ' ' + (isMissing ? '' : item.textContent)).toLowerCase();
    const byFilter = filter === 'all' ? true : filter === 'missing' ? isMissing : !isMissing && direction === filter;
    const visible = byFilter && words.every((word) => text.includes(word));
    item.classList.toggle('hidden', !visible);
    if (visible && !isMissing) shown += 1;
  }
  for (const group of document.querySelectorAll('.group')) {
    group.classList.toggle('hidden', !group.querySelector('.message:not(.hidden), .missing-item:not(.hidden)'));
  }
  document.querySelector('#empty').classList.toggle('hidden', !!document.querySelector('.group:not(.hidden)'));
}
search.addEventListener('input', apply);
for (const chip of chips) {
  chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    for (const other of chips) other.classList.toggle('active', other === chip);
    apply();
  });
}
document.querySelector('#expand').addEventListener('click', () => {
  for (const item of document.querySelectorAll('.message:not(.hidden)')) item.open = true;
});
document.querySelector('#collapse').addEventListener('click', () => {
  for (const item of document.querySelectorAll('.message')) item.open = false;
});
document.addEventListener('click', (event) => {
  const button = event.target.closest('.copy');
  if (!button) return;
  event.preventDefault();
  navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
  button.textContent = 'Copied';
  setTimeout(() => { button.textContent = 'Copy'; }, 1200);
});
function openHash() {
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target && target.tagName === 'DETAILS') { target.open = true; target.scrollIntoView({ block: 'start' }); }
}
window.addEventListener('hashchange', openHash);
openHash();
`;

export function renderCatalogHtml(data: CatalogData): string {
  const sent = data.messages.filter(({ direction }) => direction === 'sent');
  const received = data.messages.filter(({ direction }) => direction === 'received');
  const seenLine = data.totals
    ? `<b>${received.length}</b> of ${data.totals.received} server and <b>${sent.length}</b> of ${data.totals.sent} client messages seen`
    : `<b>${received.length}</b> server and <b>${sent.length}</b> client messages seen (live tables not read)`;
  const source = `${data.recordings} recording${data.recordings === 1 ? '' : 's'}, ${data.lineCount} messages${data.period ? `, ${data.period}` : ''}`;
  const gone =
    data.gone.length > 0
      ? `<p class="gone">No longer in the game's tables (renamed or removed): ${data.gone.map(escapeHtml).join(', ')}</p>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Huntera game messages</title>
<style>${STYLE}</style>
</head>
<body>
<header>
  <h1>Huntera game messages</h1>
  <div class="stats">${data.clientVersion ? `Client <b>${escapeHtml(data.clientVersion)}</b> · ` : ''}${seenLine} · from ${escapeHtml(source)}. Made by <code>pnpm message-catalog</code>; names read &lt;player&gt;, written text &lt;text, N chars&gt;.</div>
  <div class="toolbar">
    <input id="search" type="search" placeholder="Search messages and fields… (e.g. market, itemId)" autofocus>
    <button type="button" class="chip active" data-filter="all">All</button>
    <button type="button" class="chip" data-filter="sent">Client → Server</button>
    <button type="button" class="chip" data-filter="received">Server → Client</button>
    <button type="button" class="chip" data-filter="missing">Not seen yet</button>
    <button type="button" class="chip plain" id="expand">Expand all</button>
    <button type="button" class="chip plain" id="collapse">Collapse all</button>
  </div>
</header>
<main>
  ${gone}
  <section class="group" data-group="sent">
    <h2>Client → Server <small>${sent.length}</small></h2>
    ${sent.map(renderMessage).join('')}
  </section>
  <section class="group" data-group="received">
    <h2>Server → Client <small>${received.length}</small></h2>
    ${received.map(renderMessage).join('')}
  </section>
  ${renderMissing(data.missing)}
  <p id="empty" class="empty hidden">Nothing matches.</p>
</main>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
