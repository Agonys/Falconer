import { countChosen, toChoice } from '@renderer/screens/character/itemDrag/countChosen';
import { describe, expect, it } from 'vitest';

describe('countChosen', () => {
  it('keeps the amount chosen while the stack grows, and never exceeds what is left', () => {
    const choice = toChoice(30, 50);

    expect(countChosen(choice, 60)).toBe(30);
    expect(countChosen(choice, 20)).toBe(20);
  });

  it('follows the stack once all of it was chosen', () => {
    const choice = toChoice(50, 50);

    expect(countChosen(choice, 60)).toBe(60);
    expect(countChosen(choice, 40)).toBe(40);
  });

  it('is never less than one', () => {
    expect(toChoice(0, 50)).toBe(1);
  });
});
