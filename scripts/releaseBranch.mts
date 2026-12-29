/** `release/<version>` collects several changes before they go to main (docs/packaging.md). */
const RELEASE_PREFIX = 'release/';
const VERSION = /^\d+\.\d+\.\d+$/;

export function isReleaseBranch(branch: string): boolean {
  return branch.startsWith(RELEASE_PREFIX);
}

/**
 * The version a test build of this branch is one of: a release branch's own, since its
 * `package.json` still says main's, else `version`.
 */
export function findUpcomingVersion(branch: string, version: string): string {
  if (!isReleaseBranch(branch)) return version;

  const named = branch.slice(RELEASE_PREFIX.length);
  return VERSION.test(named) ? named : version;
}
