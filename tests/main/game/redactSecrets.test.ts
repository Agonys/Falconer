import { redactSecrets } from '@main/game/redactSecrets';
import { describe, expect, it } from 'vitest';

describe('redactSecrets', () => {
  it('keeps only the length of secrets, at any depth', () => {
    const message = { type: 'authenticate', clientVersion: '0.3.0', ticket: 'abcdef' };
    const nested = { session: { sessionToken: 'xyz', level: 3 } };

    expect(redactSecrets(message)).toEqual({
      type: 'authenticate',
      clientVersion: '0.3.0',
      ticket: '[redacted, 6 chars]',
    });
    expect(redactSecrets(nested)).toEqual({
      session: { sessionToken: '[redacted, 3 chars]', level: 3 },
    });
  });
});
