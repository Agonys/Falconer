/** A minimal protobuf reader: varints and length-delimited fields, the rest skipped. */
export class ProtoReader {
  pos: number;

  constructor(
    readonly bytes: Uint8Array,
    start = 0,
    readonly end = bytes.length,
  ) {
    this.pos = start;
  }

  get done(): boolean {
    return this.pos >= this.end;
  }

  varint(): number {
    let result = 0;
    let shift = 0;
    for (;;) {
      const byte = this.bytes[this.pos++];
      // Past 2^53 the precision is gone; ids and sizes never get there.
      result += (byte & 0x7f) * 2 ** shift;
      if ((byte & 0x80) === 0) return result;
      shift += 7;
      if (this.pos >= this.end) throw new Error('protobuf: truncated varint');
    }
  }

  /** The next field's number and wire type. */
  tag(): { field: number; wireType: number } {
    const key = this.varint();

    return { field: Math.floor(key / 8), wireType: key % 8 };
  }

  /** A length-delimited field's own reader. */
  sub(): ProtoReader {
    const length = this.varint();
    const reader = new ProtoReader(this.bytes, this.pos, this.pos + length);
    this.pos += length;

    return reader;
  }

  string(): string {
    const reader = this.sub();

    return new TextDecoder().decode(this.bytes.subarray(reader.pos, reader.end));
  }

  /** A repeated varint field: packed (one length-delimited run) or one value. */
  varints(wireType: number, into: number[]): void {
    if (wireType !== 2) {
      into.push(this.varint());
      return;
    }

    const reader = this.sub();
    while (!reader.done) into.push(reader.varint());
  }

  skip(wireType: number): void {
    switch (wireType) {
      case 0:
        this.varint();
        return;
      case 1:
        this.pos += 8;
        return;
      case 2: {
        // Not `pos += varint()`: that adds to the position from before the length.
        const length = this.varint();
        this.pos += length;
        return;
      }
      case 5:
        this.pos += 4;
        return;
      default:
        throw new Error(`protobuf: wire type ${wireType}`);
    }
  }
}
