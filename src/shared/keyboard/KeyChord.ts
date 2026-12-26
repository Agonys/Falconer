/** A key with the modifiers held, as a shortcut is bound. */
export interface KeyChord {
  /** The physical key (`KeyboardEvent.code`): a keyboard layout or a dead key can't change it. */
  code: string;
  control: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
}

/** A key press, as Electron's `before-input-event` gives it; `toKeyPress` for a DOM event. */
export interface KeyPress extends KeyChord {
  /** What the key types. */
  key: string;
}
