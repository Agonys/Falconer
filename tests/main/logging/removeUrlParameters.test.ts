import { removeUrlParameters } from '@main/logging/removeUrlParameters';
import { describe, expect, it } from 'vitest';

describe('removeUrlParameters', () => {
  it.each([
    {
      case: 'a query with a token',
      text: 'loaded https://example.com/game?ticket=abc123&x=1',
      logged: 'loaded https://example.com/game?…',
    },
    {
      case: 'a fragment',
      text: 'at https://example.com/#access_token=abc',
      logged: 'at https://example.com/?…',
    },
    {
      case: 'a socket address',
      text: 'wss://example.com:7171/ws?session=abc closed',
      logged: 'wss://example.com:7171/ws?… closed',
    },
    {
      case: 'every URL in the text',
      text: 'https://a.com/?t=1 then https://b.com/?t=2',
      logged: 'https://a.com/?… then https://b.com/?…',
    },
  ])('removes $case', ({ text, logged }) => {
    expect(removeUrlParameters(text)).toBe(logged);
  });

  it('leaves a URL without parameters alone', () => {
    expect(removeUrlParameters('https://example.com/game failed')).toBe(
      'https://example.com/game failed',
    );
  });
});
