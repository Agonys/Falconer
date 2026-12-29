// For the Build workflow: `node scripts/printUpcomingVersion.mts <branch>` prints the version that
// the branch's test build is one of.
import { readFileSync } from 'node:fs';
import { findUpcomingVersion } from './releaseBranch.mts';

const { version } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { version: string };

console.log(findUpcomingVersion(process.argv[2] ?? '', version));
