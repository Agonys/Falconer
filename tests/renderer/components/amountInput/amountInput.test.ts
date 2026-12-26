import { editAmount } from '@renderer/components/amountInput/editAmount';
import { groupAmount } from '@renderer/components/amountInput/groupAmount';
import { ungroupAmount } from '@renderer/components/amountInput/ungroupAmount';
import { describe, expect, it } from 'vitest';

/** `|` is the caret. */
function edit(previous: string, typed: string, inputType = 'insertText', maxDigits?: number) {
  const caret = typed.indexOf('|');
  const { text, caret: after } = editAmount({
    previous,
    text: typed.replace('|', ''),
    caret,
    inputType,
    maxDigits,
  });

  return `${text.slice(0, after)}|${text.slice(after)}`;
}

describe('groupAmount', () => {
  it.each([
    ['', ''],
    ['999', '999'],
    ['1000', '1,000'],
    ['1999999', '1,999,999'],
    ['1500k', '1,500k'],
    ['1.5000kk', '1.5000kk'],
  ])('groups %o', (plain, grouped) => {
    expect(groupAmount(plain)).toBe(grouped);
  });
});

describe('ungroupAmount', () => {
  it('keeps only the digits', () => {
    expect(ungroupAmount(' 1,999.999 gp')).toBe('1999999');
  });

  it('keeps the shorthand when it is allowed', () => {
    expect(ungroupAmount('1 500,000_0 1.5kk', true)).toBe('150000001.5kk');
  });
});

describe('editAmount', () => {
  it('keeps the caret at the end while typing', () => {
    expect(edit('100', '1000|')).toBe('1,000|');
  });

  it('keeps the caret in the middle', () => {
    expect(edit('1,000', '19|,000')).toBe('19|,000');
    expect(edit('19,000', '199|9,000')).toBe('1,99|9,000');
    expect(edit('199,999', '15|99,999')).toBe('1,5|99,999');
  });

  it('takes a paste with commas and other text', () => {
    expect(edit('', ' 1,999,999 gp|', 'insertFromPaste')).toBe('1,999,999|');
  });

  it('deletes the digit before a comma on Backspace', () => {
    expect(edit('1,000', '1|000', 'deleteContentBackward')).toBe('|000');
  });

  it('deletes the digit after a comma on Delete', () => {
    expect(edit('12,345', '12|345', 'deleteContentForward')).toBe('1,2|45');
  });

  it('deletes digits as usual', () => {
    expect(edit('1,000', '1,00|', 'deleteContentBackward')).toBe('100|');
  });

  it('cuts what goes over the most digits', () => {
    expect(edit('123', '1239|', 'insertText', 3)).toBe('123|');
    expect(edit('123', '19|23', 'insertText', 3)).toBe('1|23');
    expect(edit('', '123456|', 'insertFromPaste', 4)).toBe('1,234|');
  });
});
