import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The docs an agent trusts. The plan and the planning folder name files that don't exist yet. */
const SKIPPED = ['docs/optimization-plan.md', 'docs/planning', 'docs/protocol'];
/** Local-only folders the docs may name; a clean checkout, CI or a worktree doesn't have them. */
const GITIGNORED = ['docs/protocol/messages.html', 'logs/', 'release/'];
const PATH_PATTERN = /`((?:src|tests|docs|scripts)\/[^`\s]+)`/g;

function listMarkdown(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (SKIPPED.includes(path)) return [];
    if (entry.isDirectory()) return listMarkdown(path);

    return path.endsWith('.md') ? [path] : [];
  });
}

function findMissingPaths(file: string): string[] {
  const text = readFileSync(resolve(file), 'utf8');
  const named = [...text.matchAll(PATH_PATTERN)].map((match) => match[1]);

  return named
    .filter((path) => !/[<*{…]/.test(path))
    .filter((path) => !GITIGNORED.some((prefix) => path.startsWith(prefix)))
    .map((path) => path.replace(/:\d+(-\d+)?$/, '').replace(/[.,;:]+$/, ''))
    .filter((path) => !existsSync(resolve(path)));
}

describe('paths named in the docs', () => {
  it('are all real files and folders', () => {
    const files = ['AGENTS.md', ...listMarkdown('docs'), ...listMarkdown('src/features')];
    const missing = files.flatMap((file) =>
      findMissingPaths(file).map((path) => `${file}: ${path}`),
    );

    expect(missing).toEqual([]);
  });
});
