import type { KeyPress } from './KeyChord';

interface DomKeyEvent {
  key: string;
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export function toKeyPress(event: DomKeyEvent): KeyPress {
  return {
    key: event.key,
    code: event.code,
    control: event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    meta: event.metaKey,
  };
}
