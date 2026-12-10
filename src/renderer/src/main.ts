import './app.css';

import { workspace } from '@renderer/stores/workspace.svelte';
import { mount } from 'svelte';
import App from './App.svelte';

/** Puts back the remembered layout and rail first, so the window never draws the defaults. */
async function start(): Promise<void> {
  const target = document.getElementById('app');
  if (!target) throw new Error('No #app element');

  workspace.restore(await window.falconer.invoke('workspace:load', null));
  mount(App, { target });
}

void start();
