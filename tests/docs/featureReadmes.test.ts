import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const FEATURES_FOLDER = resolve('src/features');
const REQUIRED_HEADINGS = [
  '## What the player gets',
  '## Where the code is',
  '## Exports',
  '## Depends on',
];
const featureNames = readdirSync(FEATURES_FOLDER, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe('feature READMEs (docs/features.md)', () => {
  it('every feature has one', () => {
    const lacking = featureNames.filter((name) => !hasReadme(name));

    expect(lacking).toEqual([]);
  });

  it('every README has the required headings, in order', () => {
    const wrong = featureNames
      .filter((name) => hasReadme(name))
      .filter((name) => !hasRequiredHeadings(name));

    expect(wrong).toEqual([]);
  });
});

function hasReadme(name: string): boolean {
  return existsSync(resolve(FEATURES_FOLDER, name, 'README.md'));
}

function hasRequiredHeadings(name: string): boolean {
  const text = readFileSync(resolve(FEATURES_FOLDER, name, 'README.md'), 'utf8');
  const found = text.split('\n').filter((line) => REQUIRED_HEADINGS.includes(line));

  return (
    found.length === REQUIRED_HEADINGS.length && found.every((h, i) => h === REQUIRED_HEADINGS[i])
  );
}
