/**
 * Why a Bash or Read call shouldn't run here, or null. Read by the PreToolUse hook in
 * .claude/settings.json (scripts/toolCallHook.mts), so the advice comes when it is needed. It stops
 * slips, not intent: a command hidden in a string or another script passes.
 *
 * To add a rule: a function that takes a `ShellCommand` and returns a `Verdict` or null, listed in
 * `RULES`, with a case in tests/scripts/checkToolCall.test.ts.
 */
const CATALOG = 'docs/protocol/messages.md';
const USER_PORT = '9301';

export interface Verdict {
  decision: 'deny' | 'ask';
  reason: string;
}

export interface ToolCall {
  toolName: string;
  toolInput: unknown;
  /** The call starts in the repo's top folder. */
  isAtRoot: boolean;
}

/** One command of a line, as its words: quoted text is one word, here-documents are left out. */
interface ShellCommand {
  name: string;
  words: string[];
  /** Its output goes to another command. */
  isPiped: boolean;
  /** It runs in the repo's top folder. */
  isAtRoot: boolean;
}

type Rule = (command: ShellCommand) => Verdict | null;

const RULES: Rule[] = [
  refuseRootSearch,
  refuseWholeCatalog,
  refuseOnScreenApp,
  refuseKillByName,
  askBeforeChangingUsersApp,
];

const HEREDOC_BODY = /(<<-?\s*(['"]?)(\w+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3(?=\n|$)/g;
/** Quoted text, separators, or a run of anything else. */
const TOKENS =
  /'[^']*'|"(?:[^"\\]|\\[\s\S])*"|\|\||&&|[;&|()\n]|(?:\\[\s\S]|[^\s'";&|()\\])+|[ \t]+/g;
const SEPARATOR = /^(?:\|\||&&|[;&|()\n])$/;
const ASSIGNMENT = /^\w+=/;
/** Words that only start the command after them. */
const PREFIXES = new Set(['env', 'command', 'exec', 'sudo', 'nohup', 'time', 'then', 'do', 'else']);
const OPTIONS_WITH_VALUE = new Set(['-A', '-B', '-C', '-m', '-e', '-f']);
const CHANGES_PAGE =
  /\.click\(|dispatchEvent|\.invoke\(|\.reload\(|\.submit\(|location(?:\.href)?\s*=[^=]|\.value\s*=[^=]/;

export function checkToolCall({ toolName, toolInput, isAtRoot }: ToolCall): Verdict | null {
  const input = Object(toolInput) as Record<string, unknown>;
  if (toolName === 'Read') return checkRead(input);
  if (toolName !== 'Bash' || typeof input.command !== 'string') return null;

  for (const command of splitCommands(input.command, isAtRoot)) {
    for (const rule of RULES) {
      const verdict = rule(command);
      if (verdict) return verdict;
    }
  }

  return null;
}

function checkRead({ file_path: path, limit }: Record<string, unknown>): Verdict | null {
  const isWholeCatalog = typeof path === 'string' && path.endsWith(CATALOG) && !limit;

  return isWholeCatalog ? refuseCatalog() : null;
}

function splitCommands(text: string, isAtRoot: boolean): ShellCommand[] {
  const commands: ShellCommand[] = [];
  let words: string[] = [];
  let word = '';
  let isStillAtRoot = isAtRoot;

  const endWord = () => {
    if (word) words.push(word);
    word = '';
  };
  const endCommand = (separator: string) => {
    endWord();
    const found = toCommand(words, separator === '|', isStillAtRoot);
    if (found) commands.push(found);
    if (found?.name === 'cd') isStillAtRoot = false;
    words = [];
  };

  for (const [token] of text.replace(HEREDOC_BODY, '$1').matchAll(TOKENS)) {
    if (SEPARATOR.test(token)) endCommand(token);
    else if (/^[ \t]/.test(token)) endWord();
    else word += /^['"]/.test(token) ? token.slice(1, -1) : token;
  }
  endCommand('');

  return commands;
}

function toCommand(words: string[], isPiped: boolean, isAtRoot: boolean): ShellCommand | null {
  const start = words.findIndex((word) => !ASSIGNMENT.test(word) && !PREFIXES.has(word));
  if (start < 0) return null;

  return { name: words[start], words: words.slice(start + 1), isPiped, isAtRoot };
}

function refuseRootSearch({ name, words, isAtRoot }: ShellCommand): Verdict | null {
  if (!isAtRoot) return null;
  if (name === 'grep' ? !isRootGrep(words) : name !== 'find' || !isRootFind(words)) return null;

  return {
    decision: 'deny',
    reason:
      'logs/ and release/ are gigabytes. Search with `rg -n <pattern> src tests | head -40`, or find a file with `git ls-files | rg <name>`.',
  };
}

function isRootGrep(words: string[]): boolean {
  const isRecursive = words.some((word) => /^-[a-zA-Z]*[rR]/.test(word) || word === '--recursive');
  if (!isRecursive || words.some((word) => word.startsWith('--exclude-dir'))) return false;

  const hasPatternOption = words.includes('-e') || words.includes('-f');
  const given = words.filter(
    (word, index) => !word.startsWith('-') && !OPTIONS_WITH_VALUE.has(words[index - 1]),
  );
  const folders = given.slice(hasPatternOption ? 0 : 1).filter((word) => !/^\d*>/.test(word));

  return folders.length === 0 || folders.some(isRoot);
}

function isRootFind(words: string[]): boolean {
  if (words.includes('-maxdepth') || words.includes('-prune')) return false;

  return words.length === 0 || words[0].startsWith('-') || isRoot(words[0]);
}

function isRoot(folder: string): boolean {
  return folder === '.' || folder === './' || folder === '*';
}

function refuseWholeCatalog({ name, words, isPiped }: ShellCommand): Verdict | null {
  const isPrinted = name === 'cat' && !isPiped && !words.some((word) => word.startsWith('>'));

  return isPrinted && words.some((word) => word.endsWith(CATALOG)) ? refuseCatalog() : null;
}

function refuseCatalog(): Verdict {
  return {
    decision: 'deny',
    reason: `${CATALOG} is about 80,000 tokens. Read one message with \`pnpm find-message <type>\`.`,
  };
}

function refuseOnScreenApp({ name, words }: ShellCommand): Verdict | null {
  const isRunner = ['pnpm', 'npx', 'npm'].includes(name);
  const [program = '', ...rest] = isRunner
    ? words.filter((word) => word !== 'exec' && word !== 'run')
    : [name, ...words];
  const isScript = isRunner && ['dev', 'start'].includes(program);
  const isElectron = /(?:^|\/)electron$/.test(program) && !rest.includes('--version');
  const isVite =
    /(?:^|\/)electron-vite$/.test(program) && ['dev', 'preview'].includes(rest[0] ?? 'dev');
  if (!isScript && !isElectron && !isVite) return null;

  return {
    decision: 'deny',
    reason:
      'This opens the app on the user’s screen. Run your own copy with `pnpm run:headless` (docs/guides/running-the-app.md).',
  };
}

function refuseKillByName({ name, words }: ShellCommand): Verdict | null {
  const isByName = name === 'killall' || (name === 'pkill' && !words.includes('-P'));
  if (!isByName) return null;

  return {
    decision: 'deny',
    reason:
      'A kill by name can close the app the user plays in. Stop only what you started, by its process id: `pgrep -af <your data folder>`, then `kill <pid>`.',
  };
}

function askBeforeChangingUsersApp({ name, words }: ShellCommand): Verdict | null {
  const text = words.join(' ');
  const isPageEval = name === 'pnpm' && /^(?:run )?page eval\b/.test(text);
  if (!isPageEval || !text.includes(USER_PORT) || !CHANGES_PAGE.test(text)) return null;

  return {
    decision: 'ask',
    reason:
      'This changes the app the user plays in (port 9301): a click or a value there. Only the most recently active character may enter the game (AGENTS.md, "Rules").',
  };
}
