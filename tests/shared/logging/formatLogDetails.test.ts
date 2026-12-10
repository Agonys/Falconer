import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { describe, expect, it } from 'vitest';

describe('formatLogDetails', () => {
  it('writes an error with its stack', () => {
    const error = new Error('disk full');
    expect(formatLogDetails(['save failed', error])).toBe(`save failed ${error.stack}`);
  });

  it('follows the cause of an error', () => {
    const error = new Error('save failed', { cause: new Error('disk full') });
    expect(formatLogDetails([error])).toContain('Caused by: Error: disk full');
  });

  it('writes an object as JSON, with any error inside it readable', () => {
    const text = formatLogDetails([{ code: 5, error: new Error('boom') }]);
    expect(text).toMatch(/^\{"code":5,"error":"Error: boom/);
  });

  it('does not throw on an object that refers to itself', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(formatLogDetails([circular])).toBe('[object Object]');
  });
});
