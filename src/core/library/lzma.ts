/**
 * A small LZMA decoder (the "LZMA1" of 7-Zip), written from the format's public specification
 * (LZMA SDK, `LzmaSpec`). Enough for the game's sprite sheets: one stream, its output size known
 * in advance, all of it in memory, so the output is the dictionary.
 */

const PROB_INIT = 1024;
const TOP = 1 << 24;
const NUM_BIT_MODEL_TOTAL_BITS = 11;
const NUM_MOVE_BITS = 5;
const NUM_STATES = 12;
const NUM_LEN_TO_POS_STATES = 4;
const NUM_ALIGN_BITS = 4;
const END_POS_MODEL_INDEX = 14;
const NUM_FULL_DISTANCES = 1 << (END_POS_MODEL_INDEX >>> 1);
const MATCH_MIN_LEN = 2;

class RangeDecoder {
  private range = 0xffffffff;
  private code = 0;

  constructor(
    private readonly input: Uint8Array,
    private pos: number,
  ) {
    // The first byte is always 0.
    this.pos += 1;
    for (let i = 0; i < 4; i++) this.code = ((this.code << 8) | this.next()) >>> 0;
  }

  private next(): number {
    return this.pos < this.input.length ? this.input[this.pos++] : 0;
  }

  private normalize(): void {
    if (this.range < TOP) {
      this.range = (this.range << 8) >>> 0;
      this.code = ((this.code << 8) | this.next()) >>> 0;
    }
  }

  decodeBit(probs: Uint16Array, index: number): number {
    const prob = probs[index];
    const bound = (this.range >>> NUM_BIT_MODEL_TOTAL_BITS) * prob;
    let bit: number;
    if (this.code < bound) {
      this.range = bound;
      probs[index] = prob + (((1 << NUM_BIT_MODEL_TOTAL_BITS) - prob) >>> NUM_MOVE_BITS);
      bit = 0;
    } else {
      this.range = (this.range - bound) >>> 0;
      this.code = (this.code - bound) >>> 0;
      probs[index] = prob - (prob >>> NUM_MOVE_BITS);
      bit = 1;
    }
    this.normalize();

    return bit;
  }

  decodeDirectBits(count: number): number {
    let result = 0;
    for (let i = 0; i < count; i++) {
      this.range >>>= 1;
      const bit = this.code >= this.range ? 1 : 0;
      if (bit) this.code = (this.code - this.range) >>> 0;
      result = ((result << 1) | bit) >>> 0;
      this.normalize();
    }

    return result;
  }

  bitTree(probs: Uint16Array, offset: number, numBits: number): number {
    let node = 1;
    for (let i = 0; i < numBits; i++) node = (node << 1) + this.decodeBit(probs, offset + node);

    return node - (1 << numBits);
  }

  reverseBitTree(probs: Uint16Array, offset: number, numBits: number): number {
    let node = 1;
    let symbol = 0;
    for (let i = 0; i < numBits; i++) {
      const bit = this.decodeBit(probs, offset + node);
      node = (node << 1) + bit;
      symbol |= bit << i;
    }

    return symbol;
  }
}

class LengthDecoder {
  private readonly choice = new Uint16Array(2).fill(PROB_INIT);
  private readonly low: Uint16Array;
  private readonly mid: Uint16Array;
  private readonly high = new Uint16Array(1 << 8).fill(PROB_INIT);

  constructor(numPosStates: number) {
    this.low = new Uint16Array(numPosStates << 3).fill(PROB_INIT);
    this.mid = new Uint16Array(numPosStates << 3).fill(PROB_INIT);
  }

  decode(rc: RangeDecoder, posState: number): number {
    if (rc.decodeBit(this.choice, 0) === 0) return rc.bitTree(this.low, posState << 3, 3);
    if (rc.decodeBit(this.choice, 1) === 0) return 8 + rc.bitTree(this.mid, posState << 3, 3);

    return 16 + rc.bitTree(this.high, 0, 8);
  }
}

/** LZMA properties: `lc`, `lp`, `pb` packed in one byte. */
function readProperties(byte: number): { lc: number; lp: number; pb: number } {
  if (byte >= 9 * 5 * 5) throw new Error('LZMA: bad properties');

  return { lc: byte % 9, lp: Math.floor(byte / 9) % 5, pb: Math.floor(byte / 45) };
}

/**
 * Decodes a raw LZMA stream (no header) with the given properties byte, into exactly
 * `outputSize` bytes (fewer if the stream ends first).
 */
export function decodeLzma(
  input: Uint8Array,
  start: number,
  propertiesByte: number,
  outputSize: number,
): Uint8Array {
  const { lc, lp, pb } = readProperties(propertiesByte);
  const out = new Uint8Array(outputSize);
  const rc = new RangeDecoder(input, start);

  const literalProbs = new Uint16Array(0x300 << (lc + lp)).fill(PROB_INIT);
  const posSlot = new Uint16Array(NUM_LEN_TO_POS_STATES << 6).fill(PROB_INIT);
  const posDecoders = new Uint16Array(1 + NUM_FULL_DISTANCES - END_POS_MODEL_INDEX).fill(PROB_INIT);
  const align = new Uint16Array(1 << NUM_ALIGN_BITS).fill(PROB_INIT);
  const isMatch = new Uint16Array(NUM_STATES << 4).fill(PROB_INIT);
  const isRep = new Uint16Array(NUM_STATES).fill(PROB_INIT);
  const isRepG0 = new Uint16Array(NUM_STATES).fill(PROB_INIT);
  const isRepG1 = new Uint16Array(NUM_STATES).fill(PROB_INIT);
  const isRepG2 = new Uint16Array(NUM_STATES).fill(PROB_INIT);
  const isRep0Long = new Uint16Array(NUM_STATES << 4).fill(PROB_INIT);
  const lenDecoder = new LengthDecoder(1 << pb);
  const repLenDecoder = new LengthDecoder(1 << pb);

  const pbMask = (1 << pb) - 1;
  const lpMask = (1 << lp) - 1;
  let state = 0;
  let rep0 = 0;
  let rep1 = 0;
  let rep2 = 0;
  let rep3 = 0;
  let pos = 0;

  while (pos < outputSize) {
    const posState = pos & pbMask;

    if (rc.decodeBit(isMatch, (state << 4) + posState) === 0) {
      const prevByte = pos > 0 ? out[pos - 1] : 0;
      const litState = ((pos & lpMask) << lc) + (prevByte >>> (8 - lc));
      const base = 0x300 * litState;
      let symbol = 1;
      if (state >= 7) {
        // After a match: the byte at rep0 guides the first bits.
        let matchByte = out[pos - rep0 - 1];
        do {
          const matchBit = (matchByte >>> 7) & 1;
          matchByte <<= 1;
          const bit = rc.decodeBit(literalProbs, base + ((1 + matchBit) << 8) + symbol);
          symbol = (symbol << 1) | bit;
          if (matchBit !== bit) break;
        } while (symbol < 0x100);
      }
      while (symbol < 0x100) symbol = (symbol << 1) | rc.decodeBit(literalProbs, base + symbol);
      out[pos++] = symbol - 0x100;
      state = state < 4 ? 0 : state < 10 ? state - 3 : state - 6;
      continue;
    }

    let len: number;
    if (rc.decodeBit(isRep, state) !== 0) {
      if (pos === 0) throw new Error('LZMA: data error');
      if (rc.decodeBit(isRepG0, state) === 0) {
        if (rc.decodeBit(isRep0Long, (state << 4) + posState) === 0) {
          // A single byte at rep0.
          state = state < 7 ? 9 : 11;
          out[pos] = out[pos - rep0 - 1];
          pos++;
          continue;
        }
      } else {
        let dist: number;
        if (rc.decodeBit(isRepG1, state) === 0) dist = rep1;
        else {
          if (rc.decodeBit(isRepG2, state) === 0) dist = rep2;
          else {
            dist = rep3;
            rep3 = rep2;
          }
          rep2 = rep1;
        }
        rep1 = rep0;
        rep0 = dist;
      }
      len = repLenDecoder.decode(rc, posState);
      state = state < 7 ? 8 : 11;
    } else {
      rep3 = rep2;
      rep2 = rep1;
      rep1 = rep0;
      len = lenDecoder.decode(rc, posState);
      state = state < 7 ? 7 : 10;

      const lenState = Math.min(len, NUM_LEN_TO_POS_STATES - 1);
      const slot = rc.bitTree(posSlot, lenState << 6, 6);
      if (slot < 4) rep0 = slot;
      else {
        const numDirectBits = (slot >>> 1) - 1;
        let dist = ((2 | (slot & 1)) << numDirectBits) >>> 0;
        if (slot < END_POS_MODEL_INDEX) {
          dist += rc.reverseBitTree(posDecoders, dist - slot, numDirectBits);
        } else {
          dist += rc.decodeDirectBits(numDirectBits - NUM_ALIGN_BITS) << NUM_ALIGN_BITS;
          dist += rc.reverseBitTree(align, 0, NUM_ALIGN_BITS);
        }
        rep0 = dist >>> 0;
        // The end marker.
        if (rep0 === 0xffffffff) break;
      }
    }

    len += MATCH_MIN_LEN;
    if (rep0 >= pos) throw new Error('LZMA: distance past the start');
    for (let i = 0; i < len && pos < outputSize; i++, pos++) out[pos] = out[pos - rep0 - 1];
  }

  return pos === outputSize ? out : out.subarray(0, pos);
}
