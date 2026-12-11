/** An update found while the app runs, for the tile row's badge. Main owns it and sends every change. */
export type AppUpdateStatus =
  | { kind: 'none' }
  | { kind: 'downloading'; version: string; percent: number }
  | { kind: 'ready'; version: string };
