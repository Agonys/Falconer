import { workspace } from '@renderer/stores/workspace.svelte';
import { readScreenLocation } from './readScreenLocation';
import { screenHistory } from './ScreenHistory';

/** Run in an effect: every minimal character's place, again whenever one of them changes. */
export function recordScreenLocations(): void {
  for (const { id, name, mode, viewId } of workspace.characters) {
    if (mode !== 'minimal') continue;

    screenHistory.record(id, name, readScreenLocation(id, viewId));
  }
}
