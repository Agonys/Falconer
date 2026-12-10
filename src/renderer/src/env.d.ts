/// <reference types="svelte" />
/// <reference types="vite/client" />

import type { FalconerApi } from '@shared/ipc/FalconerApi';

declare global {
  interface Window {
    /** Set by the preload: the window's only way to the main process (shared/ipc). */
    falconer: FalconerApi;
  }
}
