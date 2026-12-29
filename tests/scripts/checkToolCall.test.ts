import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { checkToolCall } from '@scripts/checkToolCall.mts';
import { describe, expect, it } from 'vitest';

function decide(command: string, isAtRoot = true): string | null {
  const verdict = checkToolCall({ toolName: 'Bash', toolInput: { command }, isAtRoot });

  return verdict?.decision ?? null;
}

describe('checkToolCall', () => {
  it.each([
    'grep -rn "slot" .',
    'grep -rn slot',
    'ls; grep -r -A 3 slot --include=*.ts . | head',
    'find . -name "*.ts"',
    'cat docs/protocol/messages.md',
    'pnpm dev',
    'FALCONER_DEBUG_PORT=9301 pnpm start',
    'npx electron .',
    './node_modules/.bin/electron-vite preview',
    'git status && pkill -f electron',
    'killall falconer',
  ])('refuses %s', (command) => {
    expect(decide(command)).toBe('deny');
  });

  it.each([
    'grep -rn slot src tests',
    'grep -n slot README.md',
    'find src -name "*.ts"',
    'find . -maxdepth 1',
    'cat docs/protocol/messages.md | head -20',
    'pnpm run:headless --port 9333',
    'pnpm install electron-updater',
    'pnpm exec electron --version',
    'kill 1234',
    'pkill -P 1234',
    'git commit -m "docs: never pkill; pnpm dev"',
    "cat > notes.txt <<'EOF'\npkill electron\nfind .\nEOF",
    'python3 - <<EOF\nopen("a", "w").write("x")\nEOF',
    "perl -pi -e 's/a/b/' src/a.ts",
    "pnpm page eval --port 9301 'document.title'",
    "pnpm page eval --port 9333 'document.querySelector(`button`).click()'",
  ])('lets %s through', (command) => {
    expect(decide(command)).toBeNull();
  });

  it('lets a search from another folder through', () => {
    expect(decide('grep -rn slot .', false)).toBeNull();
    expect(decide('cd src && grep -rn slot .')).toBeNull();
  });

  it('asks before a click in the user’s running app', () => {
    const click = "pnpm page eval --port 9301 'document.querySelector(`button`).click()'";

    expect(decide(click)).toBe('ask');
  });

  it('refuses reading the whole catalog, not a part of it', () => {
    const read = (toolInput: object) =>
      checkToolCall({ toolName: 'Read', toolInput, isAtRoot: true })?.decision;
    const path = '/repo/docs/protocol/messages.md';

    expect(read({ file_path: path })).toBe('deny');
    expect(read({ file_path: path, offset: 10, limit: 40 })).toBeUndefined();
  });
});

describe.skipIf(process.platform === 'win32')('the tool call hook, as the settings run it', () => {
  const settings = JSON.parse(readFileSync(resolve('.claude/settings.json'), 'utf8'));
  const hook = settings.hooks.PreToolUse.find(({ matcher }: { matcher: string }) =>
    matcher.includes('Bash'),
  );

  function runHook(command: string) {
    return spawnSync('sh', ['-c', hook.hooks[0].command], {
      input: JSON.stringify({
        tool_name: 'Bash',
        tool_input: { command },
        cwd: resolve('.'),
      }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: resolve('.') },
      encoding: 'utf8',
    });
  }

  it('answers with the decision and what to do instead', () => {
    const { status, stdout } = runHook('pkill electron');

    expect(status).toBe(0);
    expect(JSON.parse(stdout).hookSpecificOutput).toMatchObject({
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: expect.stringContaining('kill <pid>'),
    });
  });

  it('says nothing about an ordinary command', () => {
    expect(runHook('git status')).toMatchObject({ status: 0, stdout: '', stderr: '' });
  });
});
