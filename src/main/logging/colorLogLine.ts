import type { LogLevel } from './LogFile';

const RESET = '\x1b[0m';
const style = (code: string, text: string): string => `\x1b[${code}m${text}${RESET}`;

const TIMESTAMP = '2';
/** Light lime (256 colours): the JSON details stand out from the words around them. */
const JSON_DETAILS = '38;5;155';

const LEVELS: Record<LogLevel, string> = {
  debug: '90',
  info: '36',
  warning: '33',
  error: '1;31',
};

const SOURCES: Record<string, string> = {
  app: '38;5;111',
  window: '38;5;213',
  overlay: '38;5;180',
  covers: '38;5;180',
  'update window': '38;5;180',
};
/** Game views and anything else: a colour picked from the name, the same every time. */
const OTHER_SOURCES = ['38;5;214', '38;5;45', '38;5;141', '38;5;222', '38;5;80', '38;5;204'];

function sourceColor(source: string): string {
  const known = SOURCES[source];
  if (known) return known;

  let hash = 0;
  for (const char of source) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return OTHER_SOURCES[hash % OTHER_SOURCES.length] as string;
}

/** Where the `{…}` or `[…]` starting at `start` ends, strings skipped; -1 if it never closes. */
function findClose(text: string, start: number): number {
  let depth = 0;
  let isInString = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (isInString) {
      if (char === '\\') i++;
      else if (char === '"') isInString = false;
    } else if (char === '"') isInString = true;
    else if (char === '{' || char === '[') depth++;
    else if (char === '}' || char === ']') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/** The message with each JSON object or array in it coloured; `[window]`-like words stay plain. */
export function colorJson(message: string): string {
  let result = '';
  let from = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message[i];
    if (char !== '{' && char !== '[') continue;

    const end = findClose(message, i);
    if (end === -1) break;

    const candidate = message.slice(i, end + 1);
    const isObjectLike = char === '{' || candidate.startsWith('[{') || candidate === '[]';
    if (!isObjectLike || !isJson(candidate)) continue;

    result += message.slice(from, i) + style(JSON_DETAILS, candidate);
    from = end + 1;
    i = end;
  }
  return result + message.slice(from);
}

/** A log line for the terminal: the time dim, the level and the source in their colours. */
export function colorLogLine(
  timestamp: string,
  level: LogLevel,
  source: string,
  message: string,
): string {
  const text = level === 'error' ? style(LEVELS.error, message) : colorJson(message);

  return [
    style(TIMESTAMP, timestamp),
    style(LEVELS[level], `[${level}]`),
    style(sourceColor(source), `[${source}]`),
    level === 'debug' ? style('2', text) : text,
  ].join(' ');
}

/** Off when the output isn't a terminal or NO_COLOR is set; FORCE_COLOR turns it on anyway. */
export function canColor(): boolean {
  if (process.env.NO_COLOR) return false;
  if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') return true;
  return Boolean(process.stdout.isTTY);
}
