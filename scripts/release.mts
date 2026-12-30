// Builds and publishes a release on GitHub: the Windows installer and the Linux AppImage, with
// the update files the installed apps read.
//
//   pnpm release                 the version in package.json, from the commit on origin/main
//   pnpm release --test          <version>-test.<n>: a prerelease that only test copies update
//                                to, from any pushed commit; on release/<v> the version is <v>
//   --dry-run                    everything but publishing
//   --skip-build --version <v>   publishes what is in release/, built as <v> (the workflow)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CHANGELOG_FILE, formatReleaseNotes, type Release } from './changelog.mts';
import { findNextTestVersion } from './findNextTestVersion.mts';
import { findUpcomingVersion } from './releaseBranch.mts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MAIN_BRANCH = 'main';
const RELEASE_FOLDER = 'release';
const INSTALLER = `${RELEASE_FOLDER}/Falconer.exe`;
const APP_IMAGE = `${RELEASE_FOLDER}/Falconer.AppImage`;
// The AppImage has its block map inside.
const PACKAGES = [INSTALLER, `${INSTALLER}.blockmap`, APP_IMAGE];

const options = process.argv.slice(2);
const isTest = options.includes('--test');
const isDryRun = options.includes('--dry-run');
const skipBuild = options.includes('--skip-build');
const givenVersion = options.includes('--version')
  ? options[options.indexOf('--version') + 1]
  : null;

function read(command: string, ...commandArguments: string[]): string {
  return execFileSync(command, commandArguments, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function run(command: string, ...commandArguments: string[]): void {
  execFileSync(command, commandArguments, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32' && command === 'pnpm',
  });
}

function stop(reason: string): never {
  console.error(`release: ${reason}`);
  process.exit(1);
}

function readPublishedTags(): string[] {
  return read('git', 'ls-remote', '--tags', '--refs', 'origin', 'v*')
    .split('\n')
    .map((line) => line.split('refs/tags/')[1])
    .filter((tag): tag is string => Boolean(tag));
}

function chooseVersion(): string {
  if (givenVersion) return givenVersion;

  const { version } = JSON.parse(readFileSync(`${ROOT}/package.json`, 'utf8')) as {
    version: string;
  };

  if (!isTest) return version;

  const branch = read('git', 'branch', '--show-current');
  return findNextTestVersion(findUpcomingVersion(branch, version), readPublishedTags());
}

function checkGitHubLogin(): void {
  try {
    read('gh', 'auth', 'status', '--active', '--hostname', 'github.com');
  } catch {
    stop('install the GitHub CLI and log in (gh auth login)');
  }
}

/** A release is built from main as pushed; a test one from any pushed commit. */
function checkCommit(tag: string): string {
  const commit = read('git', 'rev-parse', 'HEAD');
  const changes = read('git', 'status', '--porcelain', '--untracked-files=no');
  if (changes) stop('commit your changes first');

  if (isTest) {
    const branches = read('git', 'branch', '--remotes', '--contains', commit);
    if (!branches) stop('push this commit first');
  } else {
    const [mainCommit] = read('git', 'ls-remote', 'origin', `refs/heads/${MAIN_BRANCH}`).split(
      '\t',
    );
    if (commit !== mainCommit) stop(`this commit is not what is on origin/${MAIN_BRANCH}`);
  }

  if (readPublishedTags().includes(tag)) stop(`${tag} is already released`);

  return commit;
}

/** latest*.yml for a release, test*.yml for a test build: electron-builder names them by channel. */
function findUpdateFiles(): string[] {
  return readdirSync(`${ROOT}/${RELEASE_FOLDER}`)
    .filter((name) => name.endsWith('.yml') && !name.startsWith('builder-'))
    .map((name) => `${RELEASE_FOLDER}/${name}`);
}

function checkFiles(version: string): string[] {
  const missing = PACKAGES.filter((file) => !existsSync(`${ROOT}/${file}`));
  if (missing.length) stop(`missing ${missing.join(', ')}`);

  const updateFiles = findUpdateFiles();
  if (updateFiles.length < 2) stop('missing the update files (*.yml) for Windows and Linux');

  for (const updateFile of updateFiles) {
    const lines = readFileSync(`${ROOT}/${updateFile}`, 'utf8').split(/\r?\n/);
    if (!lines.includes(`version: ${version}`)) stop(`${updateFile} is not for ${version}`);
  }

  return [...PACKAGES, ...updateFiles];
}

function build(version: string): void {
  rmSync(`${ROOT}/${RELEASE_FOLDER}`, { recursive: true, force: true });
  run('pnpm', 'check');
  run('pnpm', 'dist', `-c.extraMetadata.version=${version}`);
  run('pnpm', 'dist:linux', `-c.extraMetadata.version=${version}`);
}

const version = chooseVersion();
const tag = `v${version}`;
if (!isDryRun) checkGitHubLogin();
const commit = checkCommit(tag);
if (!skipBuild) build(version);
const files = checkFiles(version);

const changelog = JSON.parse(readFileSync(`${ROOT}/${CHANGELOG_FILE}`, 'utf8')) as Release[];
const notes = formatReleaseNotes(changelog, version, readPublishedTags());
const releaseOptions = ['--target', commit, '--title', tag];
releaseOptions.push(...(notes ? ['--notes', notes] : ['--generate-notes']));
if (isTest) releaseOptions.push('--prerelease');

if (isDryRun) {
  if (notes) console.log(notes);
  console.log(
    `release: would publish ${tag}${isTest ? ' (prerelease)' : ''}:\n  ${files.join('\n  ')}`,
  );
} else {
  run('gh', 'release', 'create', tag, ...files, ...releaseOptions);
}
