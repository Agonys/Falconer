/**
 * Starts the built app on a virtual display, so it never opens on the user's screen, with a fresh
 * data folder and the DevTools port open. Builds first when `out/` is older than `src/`.
 *
 *   pnpm run:headless                    port 9333, a new data folder under $TMPDIR
 *   pnpm run:headless --port 9444
 *   pnpm run:headless --data-dir <dir>   reuse a folder (one instance per folder)
 *
 * Prints the port and the log file, then runs until stopped (Ctrl+C, or killing this process):
 * the app and its display go with it. Read its pages with `pnpm page list --port <port>` and
 * `pnpm page eval --port <port> '<expression>'` (docs/guides/running-the-app.md).
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const BUILD_ENTRY = 'out/main/index.js';
const SCREEN = '1600x1000x24';

const { values: options } = parseArgs({
  options: { port: { type: 'string', default: '9333' }, 'data-dir': { type: 'string' } },
});

const dataFolder = options['data-dir'] ?? mkdtempSync(join(tmpdir(), 'falconer-headless-'));

assertDisplayToolIsInstalled();
if (isBuildStale()) {
  console.log('out/ is older than src/: building');
  execFileSync('pnpm', ['build'], { stdio: 'inherit' });
}

const app = spawn(
  'xvfb-run',
  [
    '-a',
    '-s',
    `-screen 0 ${SCREEN}`,
    './node_modules/.bin/electron',
    '.',
    '--ozone-platform=x11',
    `--remote-debugging-port=${options.port}`,
    `--user-data-dir=${dataFolder}`,
  ],
  { stdio: 'inherit', detached: true, env: buildEnvironment() },
);

console.log(`running headless: debug port ${options.port}, data ${dataFolder}`);
console.log(`log: ${join(dataFolder, 'logs', 'recent.log')}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, stop);
app.on('exit', (code) => process.exit(code ?? 0));

function stop(): void {
  if (app.pid) process.kill(-app.pid);
}

/** Without the Wayland variable Electron can't find the user's screen, so it takes the virtual one. */
function buildEnvironment(): NodeJS.ProcessEnv {
  const { WAYLAND_DISPLAY: _removed, ...rest } = process.env;

  return { ...rest, XDG_SESSION_TYPE: 'x11' };
}

function assertDisplayToolIsInstalled(): void {
  try {
    execFileSync('which', ['xvfb-run'], { stdio: 'ignore' });
  } catch {
    console.error('xvfb-run is not installed: without it the app would open on your screen');
    process.exit(1);
  }
}

function isBuildStale(): boolean {
  if (!existsSync(BUILD_ENTRY)) return true;

  return findNewestModification('src') > statSync(BUILD_ENTRY).mtimeMs;
}

function findNewestModification(folder: string): number {
  return readdirSync(folder, { withFileTypes: true }).reduce((newest, entry) => {
    const path = join(folder, entry.name);
    const modified = entry.isDirectory() ? findNewestModification(path) : statSync(path).mtimeMs;

    return Math.max(newest, modified);
  }, 0);
}
