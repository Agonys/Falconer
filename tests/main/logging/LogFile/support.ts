import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function createLogsFolder(): string {
  return mkdtempSync(join(tmpdir(), 'falconer-logs-'));
}
