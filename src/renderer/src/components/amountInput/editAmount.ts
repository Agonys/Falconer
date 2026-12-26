import { groupAmount } from './groupAmount';
import { ungroupAmount } from './ungroupAmount';

export interface AmountEdit {
  /** The field's text before the edit, and after it as the browser left it. */
  previous: string;
  text: string;
  caret: number;
  /** `InputEvent.inputType`. */
  inputType: string;
  allowsShorthand?: boolean;
  maxDigits?: number;
}

/** The field after an edit: the digits grouped again and the caret between the same ones. */
export function editAmount(edit: AmountEdit): { text: string; caret: number } {
  const { allowsShorthand = false, maxDigits = Number.POSITIVE_INFINITY } = edit;
  const { text, caret } = deletePastSeparator(edit);

  let plain = ungroupAmount(text, allowsShorthand);
  let kept = ungroupAmount(text.slice(0, caret), allowsShorthand).length;

  // As a field's `maxlength`: what was just put in is cut, not the end of what was there.
  const excess = Math.min(kept, plain.length - maxDigits);
  if (excess > 0) {
    plain = plain.slice(0, kept - excess) + plain.slice(kept);
    kept -= excess;
  }
  const grouped = groupAmount(plain.slice(0, maxDigits));

  return { text: grouped, caret: findCaret(grouped, kept, allowsShorthand) };
}

/** Deleting only a comma would bring it straight back, so the digit beside it goes too. */
function deletePastSeparator({ previous, text, caret, inputType, allowsShorthand }: AmountEdit) {
  const isDelete = inputType.startsWith('delete');
  const isSameAmount =
    ungroupAmount(text, allowsShorthand) === ungroupAmount(previous, allowsShorthand);
  if (!isDelete || !isSameAmount || text === previous) return { text, caret };

  const start = inputType.endsWith('Forward') ? caret : Math.max(0, caret - 1);

  return { text: text.slice(0, start) + text.slice(start + 1), caret: start };
}

/** The place in `grouped` right after its first `kept` characters that aren't separators. */
function findCaret(grouped: string, kept: number, allowsShorthand: boolean): number {
  let caret = 0;
  while (
    caret < grouped.length &&
    ungroupAmount(grouped.slice(0, caret), allowsShorthand).length < kept
  ) {
    caret += 1;
  }

  return caret;
}
