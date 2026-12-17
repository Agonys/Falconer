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
/** Features whose README is still the old document in docs/page-tweaks/. Shrinks to empty. */
const WITHOUT_README_YET = new Set([
  'floatingTexts',
  'frameRate',
  'huntLoot',
  'lighting',
  'lootColors',
  'marketWindow',
  'minimizeWindows',
  'navIcons',
  'portrait',
  'spellEffects',
  'topBar',
  'twitchPlayer',
  'windowPositions',
]);

const featureNames = readdirSync(FEATURES_FOLDER, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

describe('feature READMEs (docs/features.md)', () => {
  it('every feature has one, or is listed as still waiting for one', () => {
    const lacking = featureNames.filter(
      (name) => !hasReadme(name) && !WITHOUT_README_YET.has(name),
    );

    expect(lacking).toEqual([]);
  });

  it('every README has the required headings, in order', () => {
    const wrong = featureNames
      .filter((name) => hasReadme(name))
      .filter((name) => !hasRequiredHeadings(name));

    expect(wrong).toEqual([]);
  });

  it('no feature is listed as waiting once it has its README', () => {
    const listedWithReadme = [...WITHOUT_README_YET].filter((name) => hasReadme(name));

    expect(listedWithReadme).toEqual([]);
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
