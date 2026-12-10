import type { FalconerApi } from '@shared/ipc/FalconerApi';
import { isEventChannel } from '@shared/ipc/isEventChannel';
import { isInvokeChannel } from '@shared/ipc/isInvokeChannel';
import { contextBridge, type IpcRendererEvent, ipcRenderer } from 'electron';

/** Only the channels in shared/ipc pass: the window can't reach anything else in main. */
const falconerApi: FalconerApi = {
  invoke(channel, request) {
    if (!isInvokeChannel(channel)) return Promise.reject(new Error(`Unknown channel ${channel}`));

    return ipcRenderer.invoke(channel, request);
  },

  subscribe(channel, listener) {
    if (!isEventChannel(channel)) throw new Error(`Unknown channel ${channel}`);

    const forward = (_event: IpcRendererEvent, payload: Parameters<typeof listener>[0]): void =>
      listener(payload);
    ipcRenderer.on(channel, forward);

    return () => ipcRenderer.removeListener(channel, forward);
  },
};

contextBridge.exposeInMainWorld('falconer', falconerApi);
