/** `changelog.json`'s entries, written by `pnpm merge-pr` (docs/updates.md, "Changelog"). */
export interface ChangelogChange {
  /** The commit's type. `docs` and `build` are only in GitHub's release notes. */
  type: string;
  /** The subject's area tag; changes made before the tags have none. */
  area?: string;
  text: string;
}

export interface ChangelogRelease {
  version: string;
  changes: ChangelogChange[];
}
