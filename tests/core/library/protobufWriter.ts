/** Just enough protobuf writing to build test files: varints and length-delimited fields. */
function varint(value: number): number[] {
  const out: number[] = [];
  let rest = value;
  do {
    const byte = rest % 128;
    rest = Math.floor(rest / 128);
    out.push(rest > 0 ? byte | 0x80 : byte);
  } while (rest > 0);

  return out;
}

/** A number is a varint field; a list of numbers a packed one; bytes a length-delimited one. */
export function field(number: number, value: number | number[] | Uint8Array): number[] {
  if (typeof value === 'number') return [...varint(number * 8), ...varint(value)];

  const payload = value instanceof Uint8Array ? [...value] : value.flatMap(varint);

  return [...varint(number * 8 + 2), ...varint(payload.length), ...payload];
}

export function encodeMessage(fields: number[][]): Uint8Array {
  return Uint8Array.from(fields.flat());
}
