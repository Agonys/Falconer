/** What the update window shows. Main owns it and sends every change. */
export type UpdateWindowState =
  | { kind: 'checking' }
  | { kind: 'downloading'; version: string; percent: number }
  | { kind: 'ready'; version: string };
