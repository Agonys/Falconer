const TEXT_FIELD_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

interface KeyPress {
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  target: unknown;
}

/** Whether a key press is the map's Space: on its own, and not typed into a text field. */
export function isCameraKey(press: KeyPress): boolean {
  if (press.code !== 'Space') return false;
  if (press.ctrlKey || press.altKey || press.shiftKey || press.metaKey) return false;

  const target = press.target as { tagName?: string; isContentEditable?: boolean } | null;
  if (target?.isContentEditable) return false;

  return !TEXT_FIELD_TAGS.includes(target?.tagName ?? '');
}
