import { isInvokeChannel } from '@shared/ipc/isInvokeChannel';
import { describe, expect, it } from 'vitest';

describe('isInvokeChannel', () => {
  it('lets a known channel through', () => {
    expect(isInvokeChannel('app:ping')).toBe(true);
  });

  it('stops an unknown channel', () => {
    expect(isInvokeChannel('app:quit')).toBe(false);
  });

  // A plain `in` check would let these through: every object has them.
  it.each(['toString', 'constructor', '__proto__', 'hasOwnProperty'])(
    'stops %s, a name every object has',
    (name) => {
      expect(isInvokeChannel(name)).toBe(false);
    },
  );
});
