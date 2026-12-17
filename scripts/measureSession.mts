/**
 * What an agent session's first prompt cost before its first change to the repo: how many calls,
 * how many of them read, how many read docs, and the tokens it took in. Works on the lines of a
 * Claude Code transcript (`~/.claude/projects/<project>/<session>.jsonl`). Only numbers come out,
 * never transcript text. Subagents have their own files and are not added in.
 *
 * What counts as a change: an Edit or Write to a path inside the repo, or a Bash command that
 * writes (sed -i, a redirect to a path, tee, git apply, git mv, a python open(…, 'w')). A write to
 * the scratchpad or the memory folder is outside the repo and does not count. This is a heuristic
 * for how the agents here work, not a parser of shell.
 */

export interface PhaseCost {
  calls: number;
  reads: number;
  docReads: number;
  /** Fresh input plus cache writes, minus the first call's (the system prompt, tools, memory). */
  newInputTokens: number;
  outputTokens: number;
}

export interface SessionCost {
  prompts: number;
  /** The first call's fresh input plus cache writes: what every session starts with. */
  floorTokens: number;
  /** Null when the first prompt never changed the repo. */
  beforeFirstChange: PhaseCost | null;
  firstPrompt: PhaseCost;
}

interface Usage {
  input_tokens?: number;
  output_tokens?: number;
  cache_creation_input_tokens?: number;
}

interface ContentBlock {
  type?: string;
  name?: string;
  input?: Record<string, unknown>;
}

interface TranscriptEntry {
  type?: string;
  isMeta?: boolean;
  uuid?: string;
  message?: { id?: string; usage?: Usage; content?: string | ContentBlock[] };
}

interface ToolCall {
  name: string;
  input: Record<string, unknown>;
}

interface AssistantMessage {
  usage: Usage;
  toolCalls: ToolCall[];
}

const DOC_PATTERN = /(^|[\s/"'])(docs\/|AGENTS?\.md|CLAUDE\.md)/;
const BASH_READ_PATTERN =
  /(^|[|;&]\s*)(cat|sed\s+-n|head|tail|grep|rg|ls|wc|git\s+(ls-files|grep|show|log))\b/;
const BASH_WRITE_PATTERNS = [
  /\bsed\s+(-[a-zA-Z]*i|--in-place)/,
  /\btee\b/,
  /\bgit\s+(apply|mv)\b/,
  /open\([^)]*,\s*['"][wa]/,
];
const REDIRECT_PATTERN = /(?<![\d&>=-])>>?\s*([^\s&|;)]+)/g;
const HEREDOC_BODY_PATTERN = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\b/g;
const QUOTED_TEXT_PATTERN = /'[^']*'|"(?:[^"\\]|\\.)*"/g;
const EDIT_TOOLS = new Set(['Edit', 'Write', 'NotebookEdit']);
const READ_TOOLS = new Set(['Read', 'Grep', 'Glob']);

export function measureSession(lines: string[], repoRoot: string): SessionCost {
  const { prompts, messages } = readFirstPrompt(lines);
  const floorTokens = messages.length ? readNewInput(messages[0].usage) : 0;
  const firstPrompt = emptyPhase();
  let beforeFirstChange: PhaseCost | null = null;

  for (const [index, message] of messages.entries()) {
    addUsage(firstPrompt, message.usage, index === 0);
    for (const call of message.toolCalls) {
      if (!beforeFirstChange && isChange(call, repoRoot)) beforeFirstChange = { ...firstPrompt };
      addCall(firstPrompt, call);
    }
  }

  return { prompts, floorTokens, beforeFirstChange, firstPrompt };
}

function emptyPhase(): PhaseCost {
  return { calls: 0, reads: 0, docReads: 0, newInputTokens: 0, outputTokens: 0 };
}

function readNewInput(usage: Usage): number {
  return (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
}

/** The first message's input is the floor, so it adds nothing over it. */
function addUsage(phase: PhaseCost, usage: Usage, isFirstMessage: boolean): void {
  if (!isFirstMessage) phase.newInputTokens += readNewInput(usage);
  phase.outputTokens += usage.output_tokens ?? 0;
}

function addCall(phase: PhaseCost, call: ToolCall): void {
  phase.calls += 1;
  if (!isRead(call)) return;

  phase.reads += 1;
  if (DOC_PATTERN.test(describeCall(call))) phase.docReads += 1;
}

function describeCall(call: ToolCall): string {
  const { file_path: filePath, command, pattern, path } = call.input;

  return [filePath, command, pattern, path].filter((value) => typeof value === 'string').join(' ');
}

function isRead(call: ToolCall): boolean {
  if (READ_TOOLS.has(call.name)) return true;
  if (call.name !== 'Bash') return false;

  return BASH_READ_PATTERN.test(String(call.input.command ?? ''));
}

function isChange(call: ToolCall, repoRoot: string): boolean {
  if (EDIT_TOOLS.has(call.name)) return isInsideRepo(String(call.input.file_path ?? ''), repoRoot);
  if (call.name !== 'Bash') return false;

  const command = String(call.input.command ?? '');
  if (BASH_WRITE_PATTERNS.some((pattern) => pattern.test(command))) return true;

  return [...withoutQuotedText(command).matchAll(REDIRECT_PATTERN)].some((match) =>
    isRedirectIntoRepo(match[1], repoRoot),
  );
}

/** A `>` inside a string, a regex or a heredoc's body is not a redirect. */
function withoutQuotedText(command: string): string {
  return command.replace(HEREDOC_BODY_PATTERN, '').replace(QUOTED_TEXT_PATTERN, '');
}

function isRedirectIntoRepo(target: string, repoRoot: string): boolean {
  if (target === '/dev/null' || target.startsWith('~')) return false;
  if (!target.startsWith('/')) return true;

  return isInsideRepo(target, repoRoot);
}

function isInsideRepo(path: string, repoRoot: string): boolean {
  return path.startsWith(`${repoRoot}/`);
}

/** Everything after the first human prompt and before the second. */
function readFirstPrompt(lines: string[]): { prompts: number; messages: AssistantMessage[] } {
  const order: string[] = [];
  const byId = new Map<string, AssistantMessage>();
  let prompts = 0;

  for (const line of lines) {
    const entry = parseLine(line);
    if (!entry) continue;

    if (isHumanPrompt(entry)) {
      prompts += 1;
      if (prompts > 1) break;
      continue;
    }

    if (prompts === 0 || entry.type !== 'assistant') continue;

    collectAssistantBlock(entry, order, byId);
  }

  return { prompts, messages: order.map((id) => byId.get(id) as AssistantMessage) };
}

function collectAssistantBlock(
  entry: TranscriptEntry,
  order: string[],
  byId: Map<string, AssistantMessage>,
): void {
  const message = entry.message ?? {};
  const id = String(message.id ?? entry.uuid);
  let known = byId.get(id);
  if (!known) {
    known = { usage: {}, toolCalls: [] };
    byId.set(id, known);
    order.push(id);
  }

  if (message.usage) known.usage = message.usage;
  if (!Array.isArray(message.content)) return;

  for (const block of message.content) {
    if (block.type !== 'tool_use') continue;

    known.toolCalls.push({ name: block.name ?? '', input: block.input ?? {} });
  }
}

function parseLine(line: string): TranscriptEntry | null {
  try {
    return JSON.parse(line) as TranscriptEntry;
  } catch {
    return null;
  }
}

function isHumanPrompt(entry: TranscriptEntry): boolean {
  if (entry.type !== 'user' || entry.isMeta) return false;

  const content = entry.message?.content;
  if (typeof content === 'string') return content.trim().length > 0;
  if (!Array.isArray(content)) return false;

  return !content.some((block) => block.type === 'tool_result');
}
