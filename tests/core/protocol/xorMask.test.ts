import { xorMask } from '@core/protocol/xorMask';
import { describe, expect, it } from 'vitest';

const MASK_KEY = 1_213_550_164;

/** The game client's own function (minified `We`), copied as it is, as the reference. */
// biome-ignore-start lint/suspicious/noAssignInExpressions lint/complexity/noCommaOperator lint/style/useNamingConvention: kept exactly as the game writes it
function gameMask(r: Uint8Array, e: number): void {
  let t = (e ^ MASK_KEY) >>> 0;
  t === 0 && (t = MASK_KEY);
  const n = new DataView(r.buffer, r.byteOffset, r.byteLength);
  const i = r.length & -4;
  let s = 0;
  for (; s < i; s += 4)
    (t ^= t << 13),
      (t >>>= 0),
      (t ^= t >>> 17),
      (t ^= t << 5),
      (t >>>= 0),
      n.setUint32(s, n.getUint32(s, !0) ^ t, !0);
  if (s < r.length)
    for (t ^= t << 13, t >>>= 0, t ^= t >>> 17, t ^= t << 5, t >>>= 0; s < r.length; s++)
      r[s] ^= (t >>> ((s & 3) << 3)) & 255;
}
// biome-ignore-end lint/suspicious/noAssignInExpressions lint/complexity/noCommaOperator lint/style/useNamingConvention: the game's code ends here

function sampleBytes(length: number): Uint8Array {
  return Uint8Array.from({ length }, (_, index) => (index * 37 + 11) & 0xff);
}

describe('xorMask', () => {
  it.each([0, 1, 3, 4, 5, 8, 13, 64, 1001])('matches the game for %i bytes', (length) => {
    for (const seed of [0, 1, MASK_KEY, 0xffff_ffff, 0x8000_0001]) {
      const ours = sampleBytes(length);
      const theirs = sampleBytes(length);
      xorMask(ours, seed, MASK_KEY);
      gameMask(theirs, seed);

      expect(ours).toEqual(theirs);
    }
  });

  it('masks a view into a larger buffer in place', () => {
    const whole = sampleBytes(16);
    const expected = sampleBytes(16);
    xorMask(whole.subarray(4), 7, MASK_KEY);
    gameMask(expected.subarray(4), 7);

    expect(whole).toEqual(expected);
  });
});
