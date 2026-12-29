import { measureSession } from '@scripts/measureSession.mts';
import { describe, expect, it } from 'vitest';

const REPO = '/work/falconer';

function prompt(text: string): string {
  return JSON.stringify({ type: 'user', message: { content: text } });
}

function toolResult(): string {
  const content = [{ type: 'tool_result', tool_use_id: 'x', content: 'ok' }];

  return JSON.stringify({ type: 'user', message: { content } });
}

function call(id: string, name: string, input: object, newInput = 100, output = 10): string {
  const usage = { input_tokens: 1, cache_creation_input_tokens: newInput, output_tokens: output };
  const content = [{ type: 'tool_use', name, input }];

  return JSON.stringify({ type: 'assistant', message: { id, content, usage } });
}

describe('measureSession', () => {
  describe('with a read, a doc read and then an edit', () => {
    const lines = [
      prompt('fix the thing'),
      call('a', 'Read', { file_path: `${REPO}/docs/README.md` }, 1000),
      toolResult(),
      call('b', 'Bash', { command: 'rg -n thing src | head' }, 200),
      toolResult(),
      call('c', 'Edit', { file_path: `${REPO}/src/a.ts` }, 300),
    ];
    const cost = measureSession(lines, REPO);

    it('counts the calls before the first change', () => {
      expect(cost.beforeFirstChange).toMatchObject({ calls: 2, reads: 2, docReads: 1 });
    });

    it('takes the first call as the floor and counts the rest over it', () => {
      expect(cost.floorTokens).toBe(1001);
      expect(cost.beforeFirstChange?.newInputTokens).toBe(201 + 301);
    });
  });

  describe('changes through Bash', () => {
    it.each([
      ['sed -i', "sed -i 's/a/b/' src/a.ts"],
      ['a redirect to a repo path', 'cat > docs/x.md <<EOF'],
      ['a python write', "python3 -c \"open('src/a.ts','w').write('x')\""],
    ])('counts %s as a change', (_name, command) => {
      const cost = measureSession([prompt('go'), call('a', 'Bash', { command })], REPO);
      expect(cost.beforeFirstChange).not.toBeNull();
    });

    it.each([
      ['a redirect to /dev/null', 'pnpm check > /dev/null'],
      ['stderr to stdout', 'pnpm check 2>&1 | tail -3'],
      ['a redirect to the scratchpad', 'echo x > /tmp/scratch/out.txt'],
      ['an arrow inside a search pattern', 'grep -rn "focus ->" src | head'],
      ['a comparison inside a heredoc', "python3 - <<'EOF'\nprint(1 > 0)\nEOF"],
    ])('does not count %s', (_name, command) => {
      const cost = measureSession([prompt('go'), call('a', 'Bash', { command })], REPO);
      expect(cost.beforeFirstChange).toBeNull();
    });
  });

  it('does not count a command whose output is only piped into head or tail as a read', () => {
    const lines = [prompt('go'), call('a', 'Bash', { command: 'pnpm check 2>&1 | tail -5' })];
    expect(measureSession(lines, REPO).firstPrompt.reads).toBe(0);
  });

  it('does not count a write outside the repo', () => {
    const lines = [prompt('go'), call('a', 'Write', { file_path: '/tmp/scratch/notes.md' })];
    expect(measureSession(lines, REPO).beforeFirstChange).toBeNull();
  });

  it('measures the first prompt apart and counts every prompt and the whole session', () => {
    const lines = [
      prompt('first'),
      call('a', 'Read', { file_path: `${REPO}/src/a.ts` }),
      prompt('second'),
      call('b', 'Edit', { file_path: `${REPO}/src/a.ts` }),
      prompt('third'),
      call('c', 'Read', { file_path: `${REPO}/docs/a.md` }),
    ];
    const cost = measureSession(lines, REPO);

    expect(cost.prompts).toBe(3);
    expect(cost.firstPrompt.calls).toBe(1);
    expect(cost.wholeSession).toMatchObject({ calls: 3, reads: 2, docReads: 1 });
    expect(cost.beforeFirstChange).toBeNull();
  });

  it('does not take what the harness writes for a human prompt', () => {
    const lines = [
      prompt('go'),
      prompt('<task-notification>done</task-notification>'),
      JSON.stringify({ type: 'user', isCompactSummary: true, message: { content: 'summary' } }),
    ];

    expect(measureSession(lines, REPO).prompts).toBe(1);
  });

  it('counts a message once when its blocks are on several lines', () => {
    const lines = [prompt('go'), call('a', 'Read', {}, 500), call('a', 'Read', {}, 500)];
    const cost = measureSession(lines, REPO);

    expect(cost.firstPrompt).toMatchObject({ calls: 2, newInputTokens: 0, outputTokens: 10 });
    expect(cost.floorTokens).toBe(501);
  });
});
