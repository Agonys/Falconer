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
  it.each(featureNames)('%s has a README, or is listed as still waiting for one', (name) => {
    const hasReadme = existsSync(resolve(FEATURES_FOLDER, name, 'README.md'));

    expect(hasReadme || WITHOUT_README_YET.has(name)).toBe(true);
  });

  it.each(featureNames.filter((name) => !WITHOUT_README_YET.has(name)))(
    '%s README has the required headings, in order',
    (name) => {
      const text = readFileSync(resolve(FEATURES_FOLDER, name, 'README.md'), 'utf8');
      const found = text.split('\n').filter((line) => REQUIRED_HEADINGS.includes(line));

      expect(found).toEqual(REQUIRED_HEADINGS);
    },
  );

  it('does not list a feature that has its README already', () => {
    const listedWithReadme = [...WITHOUT_README_YET].filter((name) =>
      existsSync(resolve(FEATURES_FOLDER, name, 'README.md')),
    );

    expect(listedWithReadme).toEqual([]);
  });
});
