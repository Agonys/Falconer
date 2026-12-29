import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished } from 'vitest';

/** An empty folder for one test, from the test or its `beforeEach`: gone once the test is over. */
export function createTemporaryFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), 'falconer-test-'));
  onTestFinished(() => rmSync(folder, { recursive: true, force: true }));

  return folder;
}
