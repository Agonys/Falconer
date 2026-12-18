interface KeyPress {
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

/** Whether a key press is Ctrl+F, the hunt search's: by the physical key, whatever the layout. */
export function isSearchKey(press: KeyPress): boolean {
  if (press.code !== 'KeyF' || !press.ctrlKey) return false;

  return !press.altKey && !press.shiftKey && !press.metaKey;
}
