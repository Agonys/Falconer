import { colorJson } from '@main/logging/colorLogLine';
import { describe, expect, it } from 'vitest';

const lime = (text: string): string => `\x1b[38;5;155m${text}\x1b[0m`;

describe('colorJson', () => {
  it('colours each JSON object in a message, and nothing around it', () => {
    expect(colorJson('heading back {"reason":"left"} then {"a":{"b":1}}')).toBe(
      `heading back ${lime('{"reason":"left"}')} then ${lime('{"a":{"b":1}}')}`,
    );
  });

  it('reads braces inside strings as text', () => {
    const json = '{"text":"a } and a \\" {"}';
    expect(colorJson(`x ${json}`)).toBe(`x ${lime(json)}`);
  });

  it('leaves bracketed words, plain lists and broken JSON alone', () => {
    for (const message of ['[window] ready', 'slots [1,2]', 'function f() { return 1 }', '{oops']) {
      expect(colorJson(message)).toBe(message);
    }
  });
});
