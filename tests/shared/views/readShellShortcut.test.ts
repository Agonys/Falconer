import { type KeyPress, readShellShortcut } from '@shared/views/readShellShortcut';
import { describe, expect, it } from 'vitest';

function press(fields: Partial<KeyPress>): KeyPress {
  return { key: '', code: '', control: false, alt: false, shift: false, meta: false, ...fields };
}

describe('readShellShortcut', () => {
  it.each([
    { case: 'F3', keyPress: press({ key: 'F3', code: 'F3' }), tileIndex: 2 },
    { case: 'F1', keyPress: press({ key: 'F1', code: 'F1' }), tileIndex: 0 },
  ])('$case focuses tile $tileIndex', ({ keyPress, tileIndex }) => {
    expect(readShellShortcut(keyPress)).toEqual({ action: 'focus-tile', tileIndex });
  });

  it('Ctrl+2 shows the second tile full size', () => {
    const keyPress = press({ key: '2', code: 'Digit2', control: true });

    expect(readShellShortcut(keyPress)).toEqual({ action: 'full-size', tileIndex: 1 });
  });

  it('Ctrl with the digit key reads the physical key, whatever the layout types', () => {
    const keyPress = press({ key: 'é', code: 'Digit2', control: true });

    expect(readShellShortcut(keyPress)).toEqual({ action: 'full-size', tileIndex: 1 });
  });

  it.each([
    {
      case: 'the physical key',
      keyPress: press({ key: 'Dead', code: 'Backquote', control: true }),
    },
    { case: 'the typed character', keyPress: press({ key: '`', code: 'IntlRo', control: true }) },
    { case: 'Ctrl+0 instead', keyPress: press({ key: '0', code: 'Digit0', control: true }) },
  ])('Ctrl+` goes back to the layout, read by $case', ({ keyPress }) => {
    expect(readShellShortcut(keyPress)).toEqual({ action: 'back-to-layout' });
  });

  it('Ctrl+R reloads, by the physical key', () => {
    expect(readShellShortcut(press({ key: 'r', code: 'KeyR', control: true }))).toEqual({
      action: 'reload',
    });
    expect(readShellShortcut(press({ key: 'p', code: 'KeyR', control: true }))).toEqual({
      action: 'reload',
    });
    expect(readShellShortcut(press({ key: 'r', code: 'KeyR' }))).toBeNull();
    expect(
      readShellShortcut(press({ key: 'R', code: 'KeyR', control: true, shift: true })),
    ).toBeNull();
  });

  it.each([
    { case: 'a digit without Ctrl', keyPress: press({ key: '2', code: 'Digit2' }) },
    { case: 'Ctrl+5', keyPress: press({ key: '5', code: 'Digit5', control: true }) },
    { case: 'Ctrl+F1', keyPress: press({ key: 'F1', code: 'F1', control: true }) },
    {
      case: 'Ctrl+Shift+1',
      keyPress: press({ key: '!', code: 'Digit1', control: true, shift: true }),
    },
    { case: 'Alt+F2', keyPress: press({ key: 'F2', code: 'F2', alt: true }) },
  ])('ignores $case', ({ keyPress }) => {
    expect(readShellShortcut(keyPress)).toBeNull();
  });
});
