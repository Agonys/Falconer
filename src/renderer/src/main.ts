import './app.css';

import { updateStatus } from '@renderer/stores/updateStatus.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { Logger } from '@renderer/utils/Logger';
import { DEFAULT_WORKSPACE_PREFERENCES } from '@shared/workspace/WorkspacePreferences';
import { mount } from 'svelte';
import App from './App.svelte';

/** The remembered layout and rail; the defaults if main can't give them, so the window still opens. */
async function loadWorkspacePreferences() {
  try {
    return await window.falconer.invoke('workspace:load', null);
  } catch (error) {
    Logger.error('workspace could not be loaded: using the defaults', error);

    return DEFAULT_WORKSPACE_PREFERENCES;
  }
}

/** Puts back the remembered layout and rail first, so the window never draws the defaults. */
async function start(): Promise<void> {
  Logger.info('window starting');

  const target = document.getElementById('app');
  if (!target) throw new Error('No #app element');

  workspace.restore(await loadWorkspacePreferences());
  updateStatus.follow();
  mount(App, { target });
  Logger.info('window ready');
}

start().catch((error: unknown) => Logger.error('window failed to start', error));
