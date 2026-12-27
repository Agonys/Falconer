import { findSearchField } from './findSearchField';

/** Ctrl+F: the field it goes to focuses, with its text selected. False: there is none. */
export function focusSearchField(root: ParentNode): boolean {
  const field = findSearchField(root);
  if (!field) return false;

  field.focus();
  field.select();

  return true;
}
