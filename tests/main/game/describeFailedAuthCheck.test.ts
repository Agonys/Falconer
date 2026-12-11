import { describeFailedAuthCheck } from '@main/game/describeFailedAuthCheck';
import { describe, expect, it } from 'vitest';

describe('describeFailedAuthCheck', () => {
  it('names the status, the error code and the wait', () => {
    expect(describeFailedAuthCheck(429, '30', '{"error":"rate_limited","params":{}}')).toBe(
      'HTTP 429, error "rate_limited", retry after 30 s',
    );
  });

  it('keeps only the error code of the answer', () => {
    expect(
      describeFailedAuthCheck(401, null, '{"error":"unauthorized","account":{"email":"x"}}'),
    ).toBe('HTTP 401, error "unauthorized"');
  });

  it.each([
    { case: 'no body', body: null },
    { case: 'an HTML error page', body: '<html>Bad gateway</html>' },
    { case: 'no error code', body: '{}' },
  ])('gives the status alone for $case', ({ body }) => {
    expect(describeFailedAuthCheck(502, null, body)).toBe('HTTP 502');
  });
});
