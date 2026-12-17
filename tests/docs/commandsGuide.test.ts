import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const packageScripts = Object.keys(
  JSON.parse(readFileSync(resolve('package.json'), 'utf8')).scripts as Record<string, string>,
);
const guide = readFileSync(resolve('docs/guides/commands.md'), 'utf8');

describe('docs/guides/commands.md', () => {
  it('describes every script in package.json', () => {
    const missing = packageScripts.filter(
      (script) => !guide.includes(`\`${script}\``) && !guide.includes(`pnpm ${script}`),
    );

    expect(missing).toEqual([]);
  });
});
