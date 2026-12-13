import { isPortrait, MAX_PORTRAIT_LENGTH } from '@shared/views/portrait';
import { describe, expect, it } from 'vitest';

describe('isPortrait', () => {
  it('accepts a PNG data URL', () => {
    expect(isPortrait('data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==')).toBe(true);
  });

  it.each([
    { case: 'another image type', value: 'data:image/svg+xml;base64,PHN2Zz4=' },
    { case: 'a web address', value: 'https://example.com/a.png' },
    { case: 'markup after the prefix', value: 'data:image/png;base64,"><script>' },
    { case: 'one too big', value: `data:image/png;base64,${'A'.repeat(MAX_PORTRAIT_LENGTH)}` },
    { case: 'no text', value: 42 },
  ])('refuses $case', ({ value }) => {
    expect(isPortrait(value)).toBe(false);
  });
});
