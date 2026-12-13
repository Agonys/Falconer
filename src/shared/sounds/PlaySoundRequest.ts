import type { BuiltInSoundId } from '@shared/settings/notificationSettings';

/** A sound to play now: one of the app's, or a custom file's bytes; volume 0–1. */
export type PlaySoundRequest =
  | { kind: 'built-in'; id: BuiltInSoundId; volume: number }
  | { kind: 'bytes'; bytes: Uint8Array; volume: number };
