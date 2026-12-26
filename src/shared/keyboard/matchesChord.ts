import type { KeyChord } from './KeyChord';

/** Whether two chords are the same keys; nothing matches an unset one. */
export function matchesChord(chord: KeyChord | null, other: KeyChord): boolean {
  if (!chord) return false;

  return (
    chord.code === other.code &&
    chord.control === other.control &&
    chord.alt === other.alt &&
    chord.shift === other.shift &&
    chord.meta === other.meta
  );
}
