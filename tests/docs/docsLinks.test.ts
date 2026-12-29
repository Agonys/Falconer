import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const LINK_PATTERN = /\]\(([^)\s]+)\)/g;
const HEADING_PATTERN = /^#+ (.*)$/gm;
const CATALOG = 'docs/protocol/messages.md';

const markdownFiles = execFileSync('git', ['ls-files', '*.md'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && file !== CATALOG && existsSync(file));

/** As GitHub names a heading in a link. */
function toAnchor(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\-_ ]/gu, '')
    .replaceAll(' ', '-');
}

function hasHeading(file: string, anchor: string): boolean {
  const headings = [...readFileSync(file, 'utf8').matchAll(HEADING_PATTERN)];

  return headings.some(([, heading]) => toAnchor(heading) === anchor);
}

function isBroken(file: string, link: string): boolean {
  if (/^(https?|mailto):/.test(link)) return false;

  const [path, anchor] = link.split('#');
  const target = path ? join(dirname(file), path) : file;
  if (!existsSync(target)) return true;

  return Boolean(anchor) && target.endsWith('.md') && !hasHeading(target, anchor);
}

describe('links in the docs', () => {
  it('lead to a file and a heading that exist', () => {
    const broken = markdownFiles.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(LINK_PATTERN)]
        .map(([, link]) => link)
        .filter((link) => isBroken(file, link))
        .map((link) => `${file}: ${link}`),
    );

    expect(broken).toEqual([]);
  });
});
