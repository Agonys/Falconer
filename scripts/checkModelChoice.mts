/**
 * Why a call that starts or reconfigures an agent breaks the model list in
 * docs/guides/orchestrator.md, or null when it keeps to it. Read by the PreToolUse hook in
 * .claude/settings.json (scripts/modelChoiceHook.mts), so the limit holds whatever a prompt says.
 */
const ALLOWED_MODELS = [
  'claude-haiku-5-5',
  'claude-sonnet-5-6',
  'claude-opus-5-6',
  'haiku',
  'sonnet',
  'opus',
];
const ALLOWED_EFFORTS = ['low', 'medium'];
const FORBIDDEN_SWITCHES = ['ultracode', 'fastMode'];
const T3_DELEGATE = 'mcp__t3-code__delegate_task';
const T3_CONFIGURE = 'mcp__t3-code__t3_thread_configure';

interface ModelChoice {
  models: string[];
  efforts: string[];
  switchesOn: string[];
}

export function checkModelChoice(toolName: string, toolInput: unknown): string | null {
  if (toolName === T3_CONFIGURE && !hasKey(toolInput, 'modelSelection')) return null;

  const choice: ModelChoice = { models: [], efforts: [], switchesOn: [] };
  collectChoice(toolInput, choice);
  const problem = findProblem(choice, toolName === T3_DELEGATE) ?? findUnnamed(toolName, toolInput);
  if (!problem) return null;

  return `${problem} Allowed: Haiku, Sonnet, Opus (Opus only after the user agreed), effort low or medium; nothing past the list runs (docs/guides/orchestrator.md).`;
}

/** A native subagent left without a model inherits this thread's; a fork always does. */
function findUnnamed(toolName: string, toolInput: unknown): string | null {
  if (toolName !== 'Agent' || hasKey(toolInput, 'model')) return null;
  if ((toolInput as { subagent_type?: unknown } | null)?.subagent_type === 'fork') return null;

  return 'Name the model: left out, the subagent inherits this thread’s model (Haiku for a lookup).';
}

function findProblem(choice: ModelChoice, mustNameBoth: boolean): string | null {
  const badModel = choice.models.find((model) => !ALLOWED_MODELS.includes(model));
  if (badModel) return `Model ${badModel} is not on the list.`;
  const badEffort = choice.efforts.find((effort) => !ALLOWED_EFFORTS.includes(effort));
  if (badEffort) return `Effort ${badEffort} is above the ceiling.`;
  if (choice.switchesOn.length) {
    return `${choice.switchesOn.join(', ')} are never used: they burn tokens fast.`;
  }
  if (mustNameBoth && !choice.models.length) {
    return 'Name the model in target.model: left out, the child inherits this thread’s model.';
  }
  if (mustNameBoth && !choice.efforts.length) {
    return 'Name the effort in target.options: left out, the child runs at its model’s own default.';
  }

  return null;
}

function collectChoice(value: unknown, choice: ModelChoice): void {
  if (Array.isArray(value)) {
    for (const item of value) collectChoice(item, choice);
    return;
  }
  if (!value || typeof value !== 'object') return;

  const record = value as Record<string, unknown>;
  if (typeof record.id === 'string' && 'value' in record) {
    recordOption(record.id, record.value, choice);
  }
  for (const [key, entry] of Object.entries(record)) {
    if (key === 'model' && typeof entry === 'string') choice.models.push(entry);
    else recordOption(key, entry, choice);
    collectChoice(entry, choice);
  }
}

function recordOption(name: string, value: unknown, choice: ModelChoice): void {
  if (name === 'effort' && typeof value === 'string') choice.efforts.push(value);
  if (FORBIDDEN_SWITCHES.includes(name) && value === true) choice.switchesOn.push(name);
}

function hasKey(value: unknown, key: string): boolean {
  return Boolean(value && typeof value === 'object' && key in value);
}
