import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { formatTimestamp } from '@main/logging/formatTimestamp';
import { getLogsFolder } from '@main/logging/getLogsFolder';
import { Logger } from '@main/logging/Logger';
import { contentTracing } from 'electron';

const TRACE_MS = 10_000;
const TRACES_FOLDER_NAME = 'traces';

/**
 * What Chromium does to draw a frame, from every process: the window's and the game pages'
 * frames, the GPU process, input, and the window's `performance.mark`s (each slot switch).
 */
const CATEGORIES = [
  'benchmark',
  'blink.user_timing',
  'cc',
  'gpu',
  'input',
  'toplevel',
  'ui',
  'viz',
  'disabled-by-default-devtools.timeline.frame',
  'disabled-by-default-viz.gpu_composite_time',
];

let isRecording = false;

/**
 * Settings → Dev mode: a Chromium trace of the next 10 s into logs/traces/, to open in
 * https://ui.perfetto.dev. Resolves with its path; null while one is already recording.
 */
export async function recordPerformanceTrace(): Promise<string | null> {
  if (isRecording) return null;

  isRecording = true;
  const stamp = formatTimestamp(new Date()).replace(/[: ]/g, '-');
  const folder = join(getLogsFolder(), TRACES_FOLDER_NAME);
  const file = join(folder, `trace-${stamp}.pftrace`);
  try {
    mkdirSync(folder, { recursive: true });
    await contentTracing.startRecording({
      included_categories: CATEGORIES,
      excluded_categories: ['*'],
    });
    Logger.info(`performance trace: recording for ${TRACE_MS / 1000} s`);
    await new Promise((resolve) => setTimeout(resolve, TRACE_MS));
    const saved = await contentTracing.stopRecording(file);
    Logger.info('performance trace saved', saved);

    return saved;
  } catch (error) {
    Logger.error('performance trace failed', error);

    return null;
  } finally {
    isRecording = false;
  }
}
