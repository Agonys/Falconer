import { focusSearchField } from '@renderer/navigation/focusSearchField';
import { describe, expect, it, vi } from 'vitest';

interface FieldState {
  isShown?: boolean;
  isFocused?: boolean;
}

function field({ isShown = true, isFocused = false }: FieldState = {}) {
  return {
    checkVisibility: () => isShown,
    matches: () => isFocused,
    focus: vi.fn(),
    select: vi.fn(),
  };
}

/** Only what the function asks of an element. */
function area(fields: object[], dialogs: object[] = []) {
  return {
    querySelectorAll: (selector: string) => (selector === '[role="dialog"]' ? dialogs : fields),
  };
}

function dialog(fields: object[], { isInTopLayer = false, isShown = true } = {}) {
  return {
    ...area(fields),
    checkVisibility: () => isShown,
    closest: () => (isInTopLayer ? {} : null),
  };
}

function windowWith(scope: object | null): ParentNode {
  return { querySelector: () => scope } as unknown as ParentNode;
}

describe('focusSearchField', () => {
  it('focuses and selects the first shown field', () => {
    const hidden = field({ isShown: false });
    const first = field();
    const second = field();

    expect(focusSearchField(windowWith(area([hidden, first, second])))).toBe(true);
    expect(first.focus).toHaveBeenCalled();
    expect(first.select).toHaveBeenCalled();
    expect(hidden.focus).not.toHaveBeenCalled();
    expect(second.focus).not.toHaveBeenCalled();
  });

  it('stays in the field that has the keyboard', () => {
    const first = field();
    const focused = field({ isFocused: true });

    focusSearchField(windowWith(area([first, focused])));

    expect(focused.select).toHaveBeenCalled();
    expect(first.focus).not.toHaveBeenCalled();
  });

  it("takes the open dialog's field over the screen's", () => {
    const behind = field();
    const inDialog = field();
    const closed = dialog([field()], { isShown: false });

    focusSearchField(windowWith(area([behind], [dialog([inDialog]), closed])));

    expect(inDialog.focus).toHaveBeenCalled();
    expect(behind.focus).not.toHaveBeenCalled();
  });

  it('takes a top layer dialog over a later one under it', () => {
    const onTop = field();
    const under = field();
    const dialogs = [dialog([onTop], { isInTopLayer: true }), dialog([under])];

    focusSearchField(windowWith(area([], dialogs)));

    expect(onTop.focus).toHaveBeenCalled();
    expect(under.focus).not.toHaveBeenCalled();
  });

  it('does nothing behind a dialog with no field', () => {
    const behind = field();

    expect(focusSearchField(windowWith(area([behind], [dialog([])])))).toBe(false);
    expect(behind.focus).not.toHaveBeenCalled();
  });

  it('does nothing with no field, or nothing in front', () => {
    expect(focusSearchField(windowWith(area([])))).toBe(false);
    expect(focusSearchField(windowWith(null))).toBe(false);
  });
});
