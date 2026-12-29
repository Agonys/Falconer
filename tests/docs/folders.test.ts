import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const DOCUMENT = readFileSync(resolve('docs/folders.md'), 'utf8');
/** Its sections with a line per folder; `src/features/` has one for all. */
const SECTIONS = ['src/core', 'src/main', 'src/page', 'src/shared', 'src/renderer/src'];

function listDescribed(section: string): string[] {
  const start = DOCUMENT.indexOf(`## \`${section}/\``);
  expect(start, `docs/folders.md has no section for ${section}/`).toBeGreaterThan(-1);
  const [text] = DOCUMENT.slice(start + 3).split('\n## ');

  return [...text.matchAll(/^- `([^`/]+)\/`: /gm)].map((match) => match[1]);
}

function listFolders(section: string): string[] {
  return readdirSync(resolve(section), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

describe('docs/folders.md', () => {
  it.each(SECTIONS)('has a line for every folder of %s/', (section) => {
    const described = listDescribed(section);

    expect(listFolders(section).filter((folder) => !described.includes(folder))).toEqual([]);
  });

  it.each(SECTIONS)('names no folder that %s/ lacks', (section) => {
    const missing = listDescribed(section).filter(
      (folder) => !existsSync(resolve(join(section, folder))),
    );

    expect(missing).toEqual([]);
  });

  it('has a section or line for every folder of src/', () => {
    const missing = listFolders('src').filter((folder) => !DOCUMENT.includes(`\`src/${folder}/`));

    expect(missing).toEqual([]);
  });
});
