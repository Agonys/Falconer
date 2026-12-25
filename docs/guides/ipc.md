# Messages between the window and main

The window reaches the main process only through `window.falconer`:

- `invoke(channel, request)` → a promise of the answer. `subscribe(channel, listener)` → a
  function that stops listening.
- **Adding a channel:** declare it in `shared/ipc/invokeChannels.ts` (or `eventChannels.ts`), add
  its name to `isInvokeChannel.ts` (`isEventChannel.ts`), and its handler with a request check in
  `main/ipc/handlers/`, listed in `createInvokeHandlers.ts` (or, for `update:*`, in
  `createUpdateWindowHandlers.ts`; for `overlay:*`, in `createOverlayHandlers.ts`). TypeScript
  fails the build if any of these is missing.
- **Main pushes to a window only with `sendEvent`** (`main/ipc/sendEvent.ts`), which checks the
  channel and its payload against `EventChannels`; lint refuses a raw `webContents.send`.
- Each page's channels are answered only for that page (`registerInvokeHandlers`), until it
  closes; game pages are web content too.
- Game pages have one message of their own, sent by their preload: `game-page:save-window-spot`
  (`shared/ipc/gamePageChannels.ts`, answered by `main/ipc/listenToGamePages.ts`, which checks the
  sender and the request). Everything else reaches them from main (`runPageTweaks`).
