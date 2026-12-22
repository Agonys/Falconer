/**
 * The warning an orchestrator thread gets once its context has grown too large, or null. A thread is
 * the orchestrator when it was started with `/orchestrator`; workers and other sessions get nothing.
 * Works on the lines of a Claude Code transcript. Read by scripts/contextSizeHook.mts.
 */
const WARNING_TOKENS = 150_000;
const ORCHESTRATOR_COMMAND = '<command-name>/orchestrator</command-name>';

interface Usage {
  input_tokens?: number;
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
}

interface TranscriptEntry {
  type?: string;
  isSidechain?: boolean;
  message?: { usage?: Usage; content?: string | { type?: string; text?: string }[] };
}

export function checkContextSize(lines: string[]): string | null {
  let isOrchestrator = false;
  let contextTokens = 0;

  for (const line of lines) {
    const entry = parseLine(line);
    if (!entry || entry.isSidechain) continue;

    if (entry.type === 'user') isOrchestrator ||= startsOrchestrator(entry);
    if (entry.type === 'assistant') contextTokens = readContext(entry) || contextTokens;
  }

  if (!isOrchestrator || contextTokens < WARNING_TOKENS) return null;

  const thousands = Math.round(contextTokens / 1000);

  return `This orchestrator thread's context is at ${thousands}k tokens: hand over to a new thread once no worker is running and nothing is In Progress (docs/guides/orchestrator.md).`;
}

function startsOrchestrator(entry: TranscriptEntry): boolean {
  const content = entry.message?.content;
  if (typeof content === 'string') return content.includes(ORCHESTRATOR_COMMAND);

  return content?.some((block) => block.text?.includes(ORCHESTRATOR_COMMAND)) ?? false;
}

/** 0 for a message the harness wrote itself, which carries no real usage. */
function readContext(entry: TranscriptEntry): number {
  const usage = entry.message?.usage ?? {};

  return (
    (usage.input_tokens ?? 0) +
    (usage.cache_read_input_tokens ?? 0) +
    (usage.cache_creation_input_tokens ?? 0)
  );
}

function parseLine(line: string): TranscriptEntry | null {
  try {
    return JSON.parse(line) as TranscriptEntry;
  } catch {
    return null;
  }
}
