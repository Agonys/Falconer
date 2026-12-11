const WORD_BYTES = 4;

function nextState(state: number): number {
  let next = state;
  next ^= next << 13;
  next >>>= 0;
  next ^= next >>> 17;
  next ^= next << 5;

  return next >>> 0;
}

/**
 * Masks or unmasks bytes in place (the same operation both ways): xorshift32 keyed with the
 * frame's seed and the game's mask key, one state per 4-byte little-endian word.
 */
export function xorMask(bytes: Uint8Array, seed: number, maskKey: number): void {
  let state = (seed ^ maskKey) >>> 0;
  if (state === 0) state = maskKey;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const wholeWordsEnd = bytes.length & -WORD_BYTES;
  let index = 0;
  for (; index < wholeWordsEnd; index += WORD_BYTES) {
    state = nextState(state);
    view.setUint32(index, view.getUint32(index, true) ^ state, true);
  }

  if (index === bytes.length) return;

  state = nextState(state);
  for (; index < bytes.length; index++) {
    bytes[index] ^= (state >>> ((index & 3) << 3)) & 0xff;
  }
}
