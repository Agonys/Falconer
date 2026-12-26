import type { KeyChord } from '@shared/keyboard/KeyChord';
import { matchesChord } from '@shared/keyboard/matchesChord';
import { toKeyPress } from '@shared/keyboard/toKeyPress';

const TEXT_FIELD_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

type KeyEvent = Parameters<typeof toKeyPress>[0] & { target: unknown };

/** Whether a key press is the map's "follow" key, and not typed into a text field. */
export function isCameraKey(event: KeyEvent, chord: KeyChord | null): boolean {
  if (!matchesChord(chord, toKeyPress(event))) return false;

  const target = event.target as { tagName?: string; isContentEditable?: boolean } | null;
  if (target?.isContentEditable) return false;

  return !TEXT_FIELD_TAGS.includes(target?.tagName ?? '');
}
